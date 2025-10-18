import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { Scale, Shield, Gavel, LogIn, UserPlus, ArrowRight } from 'lucide-react';

const Index = () => {
  const { user } = useAuth();

  // If user is logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-primary/5 to-background">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <div className="max-w-md mx-auto space-y-8">
          {/* Logo & Title */}
          <div className="space-y-4">
            <Logo size="lg" className="mx-auto" />
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-bold text-primary">
                Justitieel Portaal
              </h1>
              <p className="text-lg text-muted-foreground">
                Gestroomlijnde zaakbeheer voor rechtbanken en juridische professionals
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="grid gap-4 text-left">
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg shadow-card">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Gavel className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Rechter Portaal</h3>
                <p className="text-xs text-muted-foreground">Start en beheer rechtszaken</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg shadow-card">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Scale className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Advocaat Portaal</h3>
                <p className="text-xs text-muted-foreground">Abonneer op zaak notificaties</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg shadow-card">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Beheerder Portaal</h3>
                <p className="text-xs text-muted-foreground">Beheer gebruikers en machtigingen</p>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3 pt-4">
            <Button 
              onClick={() => window.location.href = '/login'}
              variant="judicial" 
              size="lg" 
              className="w-full"
            >
              <LogIn size={18} />
              Inloggen
              <ArrowRight size={18} />
            </Button>
            
            <Button 
              onClick={() => window.location.href = '/register'}
              variant="outline" 
              size="lg" 
              className="w-full"
            >
              <UserPlus size={18} />
              Account Aanmaken
            </Button>
          </div>

          {/* Demo Info */}
          <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
            <p className="font-medium mb-1">Demo Toegang:</p>
            <p>Rechter: judge@court.gov | Advocaat: lawyer@firm.com</p>
            <p>Beheerder: admin@court.gov | Wachtwoord: password</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;