import { Case } from '@/types/case';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Clock, Calendar, Hash, CheckCircle, Play, Square, Bell, BellOff, DoorOpen, Users, RotateCcw, FileText } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';

interface CaseCardProps {
  case: Case;
  caseNumber?: number;
  onStatusChange?: (caseId: string, newStatus: Case['status']) => void;
  onSubscribe?: (caseId: string) => void;
  onUnsubscribe?: (caseId: string) => void;
  onResetCase?: (caseId: string) => void;
  isComplete?: boolean;
  onToggleComplete?: (caseId: string) => void;
}

export function CaseCard({ case: caseItem, caseNumber, onStatusChange, onSubscribe, onUnsubscribe, onResetCase, isComplete = false, onToggleComplete }: CaseCardProps) {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(
    caseItem.subscribedLawyers.includes(user?.id || '')
  );

  const getStatusColor = (status: Case['status']) => {
    // For gebruiker, match the card background colors
    if (user?.role === 'gebruiker') {
      switch (status) {
        case 'scheduled': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'in-progress': return 'bg-green-100 text-green-800 border-green-200';
        case 'completed': return 'bg-gray-200 text-gray-600 border-gray-300';
        case 'cancelled': return 'bg-gray-200 text-gray-600 border-gray-300';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    }
    
    // For justitie, match the card background colors
    if (user?.role === 'justitie') {
      switch (status) {
        case 'scheduled': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'in-progress': return 'bg-green-100 text-green-800 border-green-200';
        case 'completed': return 'bg-gray-200 text-gray-600 border-gray-300';
        case 'cancelled': return 'bg-gray-200 text-gray-600 border-gray-300';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    }
    
    // Default colors
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled': return 'bg-gray-200 text-gray-600 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleCompleteCase = () => {
    // For bailiffs, this only indicates everyone is present
    onToggleComplete?.(caseItem.id);
    toast({
      title: isComplete ? "Status gewijzigd" : "Iedereen is voltallig",
      description: isComplete ? `Status bijgewerkt voor ${caseItem.rolNumber}` : `Alle partijen zijn aanwezig voor ${caseItem.rolNumber}`
    });
  };

  const handleStartCase = () => {
    onStatusChange?.(caseItem.id, 'in-progress');
    toast({
      title: "Zaak gestart",
      description: `${caseItem.caseName} is nu in behandeling`
    });
  };

  const handleStopCase = () => {
    onStatusChange?.(caseItem.id, 'completed');
    toast({
      title: "Zaak voltooid",
      description: `${caseItem.rolNumber} is voltooid`
    });
  };
  
  const handleResetCase = () => {
    onResetCase?.(caseItem.id);
    toast({
      title: "Zaak herstart",
      description: `${caseItem.rolNumber} is opnieuw ingepland`
    });
  };

  const handleSubscribe = () => {
    if (isSubscribed) {
      onUnsubscribe?.(caseItem.id);
      setIsSubscribed(false);
      toast({
        title: "Uitgeschreven",
        description: "U ontvangt geen notificaties meer voor deze zaak"
      });
    } else {
      onSubscribe?.(caseItem.id);
      setIsSubscribed(true);
      toast({
        title: "Geabonneerd",
        description: "U wordt op de hoogte gehouden van deze zaak"
      });
    }
  };

  const getCardBackground = () => {
    if (user?.role === 'gebruiker') {
      switch (caseItem.status) {
        case 'in-progress': return 'bg-green-50 border-green-200';
        case 'scheduled': return 'bg-yellow-50 border-yellow-200';
        case 'completed': return 'bg-gray-100 border-gray-300';
        default: return '';
      }
    }
    
    if (user?.role === 'justitie') {
      switch (caseItem.status) {
        case 'in-progress': return 'bg-green-50 border-green-200';
        case 'scheduled': return 'bg-yellow-50 border-yellow-200';
        case 'completed': return 'bg-gray-100 border-gray-300';
        default: return '';
      }
    }
    
    return '';
  };

  return (
    <Card className={`shadow-card hover:shadow-judicial transition-all duration-200 ${getCardBackground()}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          {/* Case Number (Judge only) */}
          {user?.role === 'justitie' && caseNumber && (
            <div className="font-bold text-lg text-muted-foreground min-w-[2rem]">
              {caseNumber}
            </div>
          )}
          
          {/* Hour */}
          <div className="flex items-center gap-1.5 text-sm min-w-[3.5rem]">
            <Clock size={14} />
            <span className="font-medium">{caseItem.hour}</span>
          </div>
          
          {/* Kamer */}
          <div className="flex items-center gap-1.5 text-sm min-w-[4rem]">
            <DoorOpen size={14} />
            <span className="font-medium">{caseItem.chamber}</span>
          </div>
          
          {/* Rol nummer */}
          <div className="flex items-center gap-1.5 text-sm min-w-[8rem]">
            <FileText size={14} />
            <span className="font-medium truncate">{caseItem.rolNumber}</span>
          </div>
          
          {/* Vaststellingscode */}
          <div className="flex items-center gap-1.5 text-sm flex-1 min-w-[6rem]">
            <Hash size={14} />
            <span className="font-medium truncate">{caseItem.settlementCode}</span>
          </div>
          
          {/* Status Badge (visible to all) */}
          <Badge className={getStatusColor(caseItem.status)} variant="outline">
            {caseItem.status === 'scheduled' ? 'Gepland' : 
             caseItem.status === 'in-progress' ? 'Bezig' :
             caseItem.status === 'completed' ? 'Voltooid' : 'Gestopt'}
          </Badge>
          
          {/* Judge Actions */}
          {user?.role === 'justitie' && (
            <>
              <div className="flex gap-1.5">
                {caseItem.status === 'completed' && (
                  <Button
                    onClick={handleResetCase}
                    variant="outline"
                    size="sm"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50 h-8 px-3"
                  >
                    <RotateCcw size={14} className="mr-1" />
                    Herstart
                  </Button>
                )}
                {(caseItem.status === 'scheduled' || caseItem.status === 'in-progress') && (
                  <>
                    <Button
                      onClick={handleCompleteCase}
                      variant={isComplete ? "case-action" : "outline"}
                      size="sm"
                      className={isComplete ? "h-8 px-3" : "border-yellow-300 text-yellow-700 hover:bg-yellow-50 h-8 px-3"}
                    >
                      <CheckCircle size={14} className="mr-1" />
                      Volledig
                    </Button>
                    {caseItem.status === 'scheduled' && (
                      <Button
                        onClick={handleStartCase}
                        variant="case-action"
                        size="sm"
                        className="h-8 px-3"
                      >
                        <Play size={14} className="mr-1" />
                        Start
                      </Button>
                    )}
                    {caseItem.status === 'in-progress' && (
                      <Button
                        onClick={handleStopCase}
                        variant="outline"
                        size="sm"
                        className="border-gray-300 text-gray-700 hover:bg-gray-50 h-8 px-3"
                      >
                        <Square size={14} className="mr-1" />
                        Stop
                      </Button>
                    )}
                  </>
                )}
              </div>
              
              {/* Tooltip for subscribed lawyers */}
              {caseItem.subscribedLawyers.length > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground cursor-help">
                        <Users size={14} />
                        <span>{caseItem.subscribedLawyers.length}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <div className="font-semibold mb-1">Geabonneerde gebruikers:</div>
                        {caseItem.subscribedLawyers.map((lawyerId, index) => (
                          <div key={lawyerId}>Gebruiker {index + 1}</div>
                        ))}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </>
          )}
          
          {/* Lawyer Actions */}
          {user?.role === 'gebruiker' && (
            <Button
              onClick={handleSubscribe}
              variant={isSubscribed ? "outline" : "case-action"}
              size="sm"
              className="h-8 px-3 whitespace-nowrap"
            >
              {isSubscribed ? (
                <>
                  <BellOff size={14} className="mr-1" />
                  Uitschrijven
                </>
              ) : (
                <>
                  <Bell size={14} className="mr-1" />
                  Abonneren
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
