import { useState } from 'react';
import { MobileLayout } from '@/components/MobileLayout';
import { CaseTable } from '@/components/CaseTable';
import { mockCases } from '@/data/mockCases';
import { Case } from '@/types/case';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Gavel, Filter } from 'lucide-react';

export default function JudgePortal() {
  const [cases, setCases] = useState<Case[]>(mockCases);
  const [selectedChamber, setSelectedChamber] = useState<string>('all');
  const [confirmStartCase, setConfirmStartCase] = useState<string | null>(null);
  const [completeCases, setCompleteCases] = useState<Set<string>>(new Set());
  
  const today = new Date().toISOString().split('T')[0];
  const todaysCases = cases.filter(c => c.date === today || c.date === '2024-01-15'); // Mock today's date
  
  const chambers = Array.from(new Set(todaysCases.map(c => c.chamber))).sort();
  
  const filteredCases = todaysCases.filter(c => {
    const chamberMatch = selectedChamber === 'all' || c.chamber === selectedChamber;
    return chamberMatch;
  });
  
  const handleStatusChange = (caseId: string, newStatus: Case['status']) => {
    if (newStatus === 'in-progress') {
      // Check if there's already a case in progress
      const hasInProgress = filteredCases.some(c => c.status === 'in-progress');
      if (hasInProgress) {
        setConfirmStartCase(caseId);
        return;
      }
    }
    
    setCases(prevCases =>
      prevCases.map(c =>
        c.id === caseId ? { ...c, status: newStatus } : c
      )
    );
  };
  
  const confirmStart = () => {
    if (confirmStartCase) {
      setCases(prevCases =>
        prevCases.map(c =>
          c.id === confirmStartCase ? { ...c, status: 'in-progress' } : c
        )
      );
      setConfirmStartCase(null);
    }
  };
  
  const handleResetCase = (caseId: string) => {
    setCases(prevCases =>
      prevCases.map(c =>
        c.id === caseId ? { ...c, status: 'scheduled' } : c
      )
    );
    setCompleteCases(prev => {
      const newSet = new Set(prev);
      newSet.delete(caseId);
      return newSet;
    });
  };
  
  const handleToggleComplete = (caseId: string) => {
    setCompleteCases(prev => {
      const newSet = new Set(prev);
      if (newSet.has(caseId)) {
        newSet.delete(caseId);
        // Change status back to scheduled
        setCases(prevCases =>
          prevCases.map(c =>
            c.id === caseId ? { ...c, status: 'scheduled' } : c
          )
        );
      } else {
        newSet.add(caseId);
        // Change status to volledig
        setCases(prevCases =>
          prevCases.map(c =>
            c.id === caseId ? { ...c, status: 'volledig' } : c
          )
        );
      }
      return newSet;
    });
  };


  return (
    <MobileLayout title="HVBA Live">
      <div className="space-y-6">
        {/* Header Stats */}
        <div className="text-center space-y-2">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-primary">
            <Gavel size={20} className="sm:w-6 sm:h-6" />
            <h2 className="text-lg sm:text-xl font-bold">
              {new Date().toLocaleDateString('nl-NL', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h2>
          </div>
        </div>


        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="space-y-2 flex-1">
            <Label htmlFor="chamber-select" className="flex items-center gap-2 text-sm font-medium">
              <Filter size={16} className="text-primary" />
              <span>Kamer</span>
            </Label>
            <Select value={selectedChamber} onValueChange={setSelectedChamber}>
              <SelectTrigger id="chamber-select">
                <SelectValue placeholder="Kamer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle kamers ({todaysCases.length})</SelectItem>
                {chambers.map(chamber => (
                  <SelectItem key={chamber} value={chamber}>
                    {chamber} ({todaysCases.filter(c => c.chamber === chamber).length})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Cases Table */}
        <CaseTable 
          cases={filteredCases}
          onStatusChange={handleStatusChange}
          onResetCase={handleResetCase}
          isComplete={(caseId) => completeCases.has(caseId)}
          onToggleComplete={handleToggleComplete}
        />
      </div>
      
      <AlertDialog open={!!confirmStartCase} onOpenChange={() => setConfirmStartCase(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Zaak starten?</AlertDialogTitle>
            <AlertDialogDescription>
              Er is al een zaak in behandeling. Weet u zeker dat u een nieuwe zaak wilt starten?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStart}>
              Zaak starten
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MobileLayout>
  );
}