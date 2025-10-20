import { Case } from '@/types/case';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FileText, Users, ArrowUpDown, ArrowUp, ArrowDown, Play, Square, CheckCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';

type SortField = 'hour' | 'chamber' | 'rolNumber' | 'settlementCode' | 'status' | 'subscribed';
type SortDirection = 'asc' | 'desc';

interface CaseTableProps {
  cases: Case[];
  onStatusChange?: (caseId: string, newStatus: Case['status']) => void;
  onResetCase?: (caseId: string) => void;
  isComplete?: (caseId: string) => boolean;
  onToggleComplete?: (caseId: string) => void;
  onSubscribe?: (caseId: string) => void;
  onUnsubscribe?: (caseId: string) => void;
}

export function CaseTable({ 
  cases, 
  onStatusChange,
  onResetCase,
  isComplete,
  onToggleComplete,
  onSubscribe,
  onUnsubscribe
}: CaseTableProps) {
  const { user } = useAuth();
  const [sortField, setSortField] = useState<SortField>('hour');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const isSubscribed = (caseItem: Case) => {
    return caseItem.subscribedLawyers.includes(user?.id || '');
  };

  const sortedCases = [...cases].sort((a, b) => {
    let compareA: string | number = '';
    let compareB: string | number = '';

    switch (sortField) {
      case 'hour':
        compareA = a.hour;
        compareB = b.hour;
        break;
      case 'chamber':
        compareA = a.chamber;
        compareB = b.chamber;
        break;
      case 'rolNumber':
        compareA = a.rolNumber;
        compareB = b.rolNumber;
        break;
      case 'settlementCode':
        compareA = a.settlementCode;
        compareB = b.settlementCode;
        break;
      case 'status':
        const statusOrder = { 'volledig': 0, 'in-progress': 1, 'scheduled': 2, 'completed': 3, 'cancelled': 4 };
        compareA = statusOrder[a.status] || 999;
        compareB = statusOrder[b.status] || 999;
        break;
      case 'subscribed':
        const aSubscribed = isSubscribed(a) ? 1 : 0;
        const bSubscribed = isSubscribed(b) ? 1 : 0;
        compareA = aSubscribed;
        compareB = bSubscribed;
        break;
    }

    if (compareA < compareB) return sortDirection === 'asc' ? -1 : 1;
    if (compareA > compareB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Create numbering per chamber for justitie portal
  const chamberNumbers = new Map<string, number>();
  const getChamberNumber = (chamber: string) => {
    if (!chamberNumbers.has(chamber)) {
      chamberNumbers.set(chamber, 1);
    } else {
      chamberNumbers.set(chamber, chamberNumbers.get(chamber)! + 1);
    }
    return chamberNumbers.get(chamber)!;
  };

  const getStatusColor = (status: Case['status']) => {
    switch (status) {
      case 'volledig':
        return 'bg-[hsl(var(--status-volledig))] text-white';
      case 'in-progress':
        return 'bg-[hsl(var(--status-start))] text-white';
      case 'scheduled':
        return 'bg-white text-foreground border border-border';
      case 'completed':
        return 'bg-gray-400 text-white';
      case 'cancelled':
        return 'bg-gray-300 text-gray-700';
    }
  };

  const getRowColor = (status: Case['status']) => {
    switch (status) {
      case 'volledig':
        return 'bg-[hsl(var(--status-volledig))]/10 hover:bg-[hsl(var(--status-volledig))]/20';
      case 'in-progress':
        return 'bg-[hsl(var(--status-start))]/10 hover:bg-[hsl(var(--status-start))]/20';
      case 'scheduled':
        return 'hover:bg-muted/50';
      case 'completed':
        return 'bg-gray-100 hover:bg-gray-200';
      case 'cancelled':
        return 'bg-gray-50 hover:bg-gray-100';
    }
  };

  const getStatusText = (status: Case['status']) => {
    switch (status) {
      case 'volledig': return 'Volledig';
      case 'in-progress': return 'Bezig';
      case 'scheduled': return 'Gepland';
      case 'completed': return 'Voltooid';
      case 'cancelled': return 'Geannuleerd';
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-1 h-4 w-4 inline" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="ml-1 h-4 w-4 inline" />
      : <ArrowDown className="ml-1 h-4 w-4 inline" />;
  };

  const handleSubscribe = (caseId: string, currentlySubscribed: boolean) => {
    if (currentlySubscribed && onUnsubscribe) {
      onUnsubscribe(caseId);
      toast({
        title: "Uitgeschreven",
        description: "Je bent uitgeschreven voor deze zaak",
      });
    } else if (!currentlySubscribed && onSubscribe) {
      onSubscribe(caseId);
      toast({
        title: "Ingeschreven",
        description: "Je ontvangt nu notificaties voor deze zaak",
      });
    }
  };

  const handleStart = (caseId: string) => {
    onStatusChange?.(caseId, 'in-progress');
  };

  const handleStop = (caseId: string) => {
    onStatusChange?.(caseId, 'completed');
  };

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {user?.role === 'justitie' && (
              <TableHead className="w-16">Nr.</TableHead>
            )}
            <TableHead 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort('hour')}
            >
              Uur <SortIcon field="hour" />
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort('chamber')}
            >
              Kamer <SortIcon field="chamber" />
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort('rolNumber')}
            >
              Rolnummer <SortIcon field="rolNumber" />
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort('settlementCode')}
            >
              Vaststellingscode <SortIcon field="settlementCode" />
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort('status')}
            >
              Status <SortIcon field="status" />
            </TableHead>
            {user?.role === 'gebruiker' && (
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('subscribed')}
              >
                Notificaties <SortIcon field="subscribed" />
              </TableHead>
            )}
            {user?.role === 'justitie' && (
              <>
                <TableHead>Acties</TableHead>
                
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedCases.map((caseItem) => {
            const subscribed = isSubscribed(caseItem);
            const complete = isComplete?.(caseItem.id) || false;
            const chamberNumber = user?.role === 'justitie' ? getChamberNumber(caseItem.chamber) : 0;
            
            return (
              <TableRow key={caseItem.id} className={getRowColor(caseItem.status)}>
                {user?.role === 'justitie' && (
                  <TableCell className="font-medium text-muted-foreground">{chamberNumber}</TableCell>
                )}
                <TableCell className="font-medium">{caseItem.hour}</TableCell>
                <TableCell>{caseItem.chamber}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-primary" />
                    {caseItem.rolNumber}
                  </div>
                </TableCell>
                <TableCell>{caseItem.settlementCode}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(caseItem.status)}>
                    {getStatusText(caseItem.status)}
                  </Badge>
                </TableCell>
                
                {user?.role === 'gebruiker' && (
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant={subscribed ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleSubscribe(caseItem.id, subscribed)}
                          >
                            {subscribed ? "Uitschrijven" : "Abonneren"}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="space-y-1">
                            <p className="font-semibold">Abonnees ({caseItem.subscribedLawyers.length})</p>
                            {caseItem.subscribedLawyers.length === 0 ? (
                              <p className="text-xs text-muted-foreground">Geen abonnees</p>
                            ) : (
                              caseItem.subscribedLawyers.map((lawyerId, idx) => (
                                <p key={idx} className="text-xs">Gebruiker {idx + 1}</p>
                              ))
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                )}

                {user?.role === 'justitie' && (
                  <TableCell>
                    <TooltipProvider>
                      <div className="flex flex-wrap gap-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              onClick={() => onToggleComplete?.(caseItem.id)}
                              className={
                                complete
                                  ? "bg-white text-[hsl(var(--status-volledig))] hover:bg-white/90 border border-[hsl(var(--status-volledig))] "
                                  : "bg-[hsl(var(--status-volledig))] text-white hover:bg-[hsl(var(--status-volledig))]/90"
                              }
                            >
                              <CheckCircle className="h-4 w-4" />
                              Volledig
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="space-y-1">
                              <p className="font-semibold">Abonnees ({caseItem.subscribedLawyers.length})</p>
                              {caseItem.subscribedLawyers.length === 0 ? (
                                <p className="text-xs text-muted-foreground">Geen abonnees</p>
                              ) : (
                                caseItem.subscribedLawyers.map((lawyerId, idx) => (
                                  <p key={idx} className="text-xs">Gebruiker {idx + 1}</p>
                                ))
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>

                        {(caseItem.status === 'volledig' || caseItem.status === 'scheduled') && (
                          <Button
                            size="sm"
                            onClick={() => handleStart(caseItem.id)}
                            className="bg-[hsl(var(--status-start))] text-white hover:bg-[hsl(var(--status-start))]/90"
                          >
                            <Play className="h-4 w-4" />
                            Start
                          </Button>
                        )}

                        {caseItem.status === 'in-progress' && (
                          <Button
                            size="sm"
                            onClick={() => handleStop(caseItem.id)}
                            className="bg-[hsl(var(--status-stop))] text-white hover:bg-[hsl(var(--status-stop))]/90"
                          >
                            <Square className="h-4 w-4" />
                            Stop
                          </Button>
                        )}

                        {caseItem.status === 'completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onResetCase?.(caseItem.id)}
                          >
                            <RotateCcw className="h-4 w-4" />
                            Herstart
                          </Button>
                        )}
                      </div>
                    </TooltipProvider>
                  </TableCell>
                )}

                {user?.role === 'justitie' && (
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            
                          >
                            <Users className="h-4 w-3 mr-1" />
                            {caseItem.subscribedLawyers.length}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent >
                          <div className="space-y-1">
                            <p className="font-semibold">Abonnees ({caseItem.subscribedLawyers.length})</p>
                            {caseItem.subscribedLawyers.length === 0 ? (
                              <p className="text-xs text-muted-foreground">Geen abonnees</p>
                            ) : (
                              caseItem.subscribedLawyers.map((lawyerId, idx) => (
                                <p key={idx} className="text-xs">Gebruiker {idx + 1}</p>
                              ))
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
