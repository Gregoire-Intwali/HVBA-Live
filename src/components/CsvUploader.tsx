import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Case } from '@/types/case';

interface CsvUploaderProps {
  onCasesImported: (cases: Case[]) => void;
}

export function CsvUploader({ onCasesImported }: CsvUploaderProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Onjuist bestandstype",
        description: "Selecteer een CSV bestand",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        throw new Error('CSV moet minstens één rij data bevatten');
      }

      const cases: Case[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const values = line.split(';').map(v => v.trim().replace(/"/g, ''));
        
        if (values.length < 5) continue;
        
        // Parse date from DD-MM-YYYY to YYYY-MM-DD
        const dateParts = values[1].split('-');
        const isoDate = dateParts.length === 3 
          ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`
          : values[1];
        
        const caseData: Case = {
          id: `import-${Date.now()}-${i}`,
          chamber: values[0],
          date: isoDate,
          hour: values[2],
          settlementCode: values[3],
          rolNumber: values[4],
          caseName: values[4], // Use rolNumber as caseName for display
          status: 'scheduled',
          judgeId: '2',
          subscribedLawyers: [],
          createdAt: new Date().toISOString()
        };
        
        // Validate required fields
        if (caseData.chamber && caseData.date && caseData.hour && caseData.settlementCode && caseData.rolNumber) {
          cases.push(caseData);
        }
      }

      if (cases.length === 0) {
        throw new Error('Geen geldige zaken gevonden in CSV');
      }

      onCasesImported(cases);
      
      toast({
        title: "Import succesvol",
        description: `${cases.length} zaken geïmporteerd`,
      });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      toast({
        title: "Import mislukt",
        description: error instanceof Error ? error.message : "Onbekende fout",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload size={20} />
          CSV Import
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          <p className="mb-2">Upload een CSV bestand met puntkomma (;) gescheiden velden:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Kamer (bijv. B4E3)</li>
            <li>Datum (DD-MM-YYYY formaat)</li>
            <li>Uur (HH:MM formaat)</li>
            <li>Code van vaststelling</li>
            <li>Rolnummer</li>
          </ul>
        </div>
        
        <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <FileText size={32} className="text-muted-foreground" />
            <span className="text-sm font-medium">
              {isProcessing ? 'Verwerken...' : 'Klik om CSV bestand te selecteren'}
            </span>
          </label>
        </div>

        <div className="bg-muted/30 rounded-lg p-3 text-xs">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">Voorbeeld CSV format:</p>
              <code className="block mt-1 text-xs">
                B4E3;26-09-2025;09:00;747§2 al.3 Ger.W.;2024/AR/1835<br/>
                B4E3;26-09-2025;11:30;612§1 Ger.W.;2024/AR/1836
              </code>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}