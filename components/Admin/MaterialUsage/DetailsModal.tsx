import { MaterialUsageRecord } from './types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Package } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DetailsModalProps {
  record: MaterialUsageRecord | null;
  onClose: () => void;
}

export function DetailsModal( { record, onClose }: DetailsModalProps ) {
  return (
    <Dialog open={!!record}
onOpenChange={( open ) => !open && onClose()}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="border-b pb-4 pr-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-secondary text-secondary-foreground">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold">
                Detail Penggunaan Material: {record?.material_used}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Posko {record?.post} • Petugas {record?.officer_1 || record?.officer}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          {record && (
            <div className="space-y-6 pt-4 pb-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs">Tanggal:</span>
                  <span className="font-mono font-semibold">
                    {format( new Date( record.usage_date ), 'dd MMM yyyy', { locale : idLocale } )}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Petugas 1:</span>
                  <span className="font-medium">
                    {record.officer_1 || record.officer}
                  </span>
                </div>
                {record.officer_2 && (
                  <div>
                    <span className="text-muted-foreground block text-xs">Petugas 2:</span>
                    <span className="font-medium">
                      {record.officer_2}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground block text-xs">ID Pelanggan:</span>
                  <span className="font-mono">{record.customer_id}</span>
                </div>
                {record.customer_name && (
                  <div>
                    <span className="text-muted-foreground block text-xs">Nama Pelanggan:</span>
                    <span className="font-medium">{record.customer_name}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground block text-xs">No Gangguan:</span>
                  <span className="font-mono font-medium">
                    {record.outage_number}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">No LG:</span>
                  <span className="font-mono">{record.lg_number}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground block text-xs">Alamat:</span>
                  <span>{record.address}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border">
                <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  Material Terpakai
                </h4>
                <div className="flex items-center gap-2">
                  <Badge variant="default"
className="font-mono text-sm px-3 py-1"
                  >
                    {record.material_used} <strong className="ml-2 opacity-80">x{record.quantity}</strong>
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </ScrollArea>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>
            Tutup
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
