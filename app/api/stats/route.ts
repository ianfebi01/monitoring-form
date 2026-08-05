export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { format } from 'date-fns';

export async function GET() {
  try {
    const db = await getDb();

    // 1. Total counts
    const totalSps4 = await db.collection( 'implementasi_sps4' ).countDocuments();
    const totalMatUsage = await db.collection( 'pemakaian_material' ).countDocuments();

    // 2. Shift distribution for SPS4
    const shiftRes = await db.collection( 'implementasi_sps4' ).aggregate( [
      {
        $group : {
          _id   : '$shift',
          count : { $sum : 1 }
        }
      }
    ] ).toArray();

    const shiftData = shiftRes.map( r => ( {
      shift : r._id === 'P' ? 'Pagi' : r._id === 'S' ? 'Siang' : r._id === 'M' ? 'Malam' : r._id,
      count : r.count
    } ) );

    // 3. Post comparison (Ciledug vs Bintaro)
    const postSps4Res = await db.collection( 'implementasi_sps4' ).aggregate( [
      {
        $group : {
          _id   : '$post',
          count : { $sum : 1 }
        }
      }
    ] ).toArray();

    const postMatRes = await db.collection( 'pemakaian_material' ).aggregate( [
      {
        $group : {
          _id   : '$post',
          count : { $sum : 1 }
        }
      }
    ] ).toArray();

    const postComparison = {
      sps4     : postSps4Res.map( r => ( { post : r._id, count : r.count } ) ),
      material : postMatRes.map( r => ( { post : r._id, count : r.count } ) ),
    };

    // 4. Material items aggregated from pemakaian_material
    const topMaterialsRes = await db.collection( 'pemakaian_material' ).aggregate( [
      {
        $group : {
          _id       : '$material_used',
          total_qty : { $sum : '$quantity' }
        }
      },
      {
        $sort : { total_qty : -1 }
      },
      {
        $limit : 10
      }
    ] ).toArray();

    const topMaterials = topMaterialsRes.map( r => ( {
      name     : r._id,
      quantity : r.total_qty,
    } ) );

    // 5. Recent submissions date breakdown
    // MongoDB date aggregation
    const recentSubmissionsRes = await db.collection( 'implementasi_sps4' ).aggregate( [
      {
        $group : {
          _id   : { $dateToString : { format : "%Y-%m-%d", date : { $toDate : "$report_date" } } },
          count : { $sum : 1 }
        }
      },
      {
        $sort : { _id : 1 }
      },
      {
        $limit : 14
      }
    ] ).toArray();

    const submissionTimeline = recentSubmissionsRes.map( r => ( {
      date_str : r._id,
      count    : r.count,
    } ) );

    return NextResponse.json( {
      summary : {
        totalSps4,
        totalMatUsage,
        activePosts        : 2,
        ratingEvidensCount : totalSps4, // Just a placeholder matching old logic
      },
      shiftData,
      postComparison,
      topMaterials,
      submissionTimeline,
    } );
  } catch ( error: any ) {
    console.error( 'Error fetching stats:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to load dashboard statistics' },
      { status : 500 }
    );
  }
}
