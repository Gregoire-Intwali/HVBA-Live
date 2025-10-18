import { useState } from 'react';
import { MobileLayout } from '@/components/MobileLayout';
import { CaseTable } from '@/components/CaseTable';
import { mockCases } from '@/data/mockCases';
import { Case } from '@/types/case';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Scale, Filter } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function LawyerPortal() {
  const { user } = useAuth();
  const [cases, setCases] = useState<Case[]>(mockCases);
  const [selectedChamber, setSelectedChamber] = useState<string>('all');
  
  const today = new Date().toISOString().split('T')[0];
  const todaysCases = cases.filter(c => c.date === today || c.date === '2024-01-15'); // Mock today's date
  
  const chambers = Array.from(new Set(todaysCases.map(c => c.chamber))).sort();
  
  const filteredCases = todaysCases.filter(c => {
    const chamberMatch = selectedChamber === 'all' || c.chamber === selectedChamber;
    return chamberMatch;
  });

  const handleSubscribe = (caseId: string) => {
    setCases(prevCases =>
      prevCases.map(c =>
        c.id === caseId 
          ? { ...c, subscribedLawyers: [...c.subscribedLawyers, user?.id || ''] }
          : c
      )
    );
  };

  const handleUnsubscribe = (caseId: string) => {
    setCases(prevCases =>
      prevCases.map(c =>
        c.id === caseId 
          ? { ...c, subscribedLawyers: c.subscribedLawyers.filter(id => id !== user?.id) }
          : c
      )
    );
  };

  return (
    <MobileLayout title="HVBA Live">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-primary">
            <Scale size={20} className="sm:w-6 sm:h-6" />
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
          onSubscribe={handleSubscribe}
          onUnsubscribe={handleUnsubscribe}
        />
      </div>
    </MobileLayout>
  );
}