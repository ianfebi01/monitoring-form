import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';

export const metadata: Metadata = {
  title       : 'Monitoring Form | SPS4 & Pemakaian Material',
  description : 'Executive dashboard and form management system for SPS4 implementation and material usage.',
};

export default async function RootLayout( {
  children,
}: {
  children: React.ReactNode;
} ) {
  const session = await getServerSession( authOptions );

  return (
    <html lang="en">
      <body className="bg-white text-navy font-primary">
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
