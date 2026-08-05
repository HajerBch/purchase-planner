import * as React from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { buildExportFile, exportFilename, ImportError, normalizePlannerData } from '@/lib/io';
import { readJsonFile } from '@/lib/storage';
import { downloadFile } from '@/lib/utils';
import { usePlanner } from '@/store/planner-context';
import type { PlannerData } from '@/types';

export function DataTransfer() {
  const { data, replaceData, clearAll } = usePlanner();
  const { toast } = useToast();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = React.useState<{ data: PlannerData; name: string } | null>(null);
  const [confirmClear, setConfirmClear] = React.useState(false);

  const handleExport = () => {
    downloadFile(exportFilename(), JSON.stringify(buildExportFile(data), null, 2));
    toast({
      title: 'Plan exported',
      description: `${data.purchases.length} purchases and ${data.categories.length} categories saved to your device.`,
      tone: 'success',
    });
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const parsed = await readJsonFile(file);
      const normalized = normalizePlannerData(parsed);
      setPendingImport({ data: normalized, name: file.name });
    } catch (error) {
      toast({
        title: "That file didn't import",
        description:
          error instanceof ImportError || error instanceof Error
            ? error.message
            : 'The file could not be read as a plan.',
        tone: 'error',
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            Everything lives in this browser. Export a copy before clearing site data or switching device.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download />
            Export JSON
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload />
            Import JSON
          </Button>
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 />
            Clear all purchases
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
        </CardContent>
      </Card>

      <AlertDialog open={Boolean(pendingImport)} onOpenChange={(open) => (!open ? setPendingImport(null) : undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace this plan?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingImport?.name} holds {pendingImport?.data.purchases.length} purchases across{' '}
              {pendingImport?.data.categories.length} categories. Importing replaces what&rsquo;s on screen now.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pendingImport) return;
                replaceData(pendingImport.data, `Imported ${pendingImport.name}`, 'data-imported');
                toast({
                  title: 'Plan imported',
                  description: `${pendingImport.data.purchases.length} purchases loaded.`,
                  tone: 'success',
                });
                setPendingImport(null);
              }}
            >
              Import and replace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear every purchase?</AlertDialogTitle>
            <AlertDialogDescription>
              Your budget and categories stay. The {data.purchases.length} purchases on the list are removed and this
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep them</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                clearAll();
                toast({ title: 'Purchases cleared', tone: 'warning' });
              }}
            >
              Clear purchases
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
