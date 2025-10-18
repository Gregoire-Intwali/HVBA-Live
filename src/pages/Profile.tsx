import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { MobileLayout } from '@/components/MobileLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Mail, Lock, Bell } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Profile() {
  const { user } = useAuth();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notificationPref, setNotificationPref] = useState<'sms' | 'whatsapp'>(
    user?.notificationPreference || 'whatsapp'
  );

  const handleUpdateName = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Naam bijgewerkt",
      description: "Uw naam is succesvol bijgewerkt"
    });
  };

  const handleUpdateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "E-mail bijgewerkt",
      description: "Uw e-mailadres is succesvol bijgewerkt"
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({
        title: "Wachtwoorden komen niet overeen",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Wachtwoord bijgewerkt",
      description: "Uw wachtwoord is succesvol bijgewerkt"
    });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleUpdateNotification = () => {
    toast({
      title: "Meldingvoorkeur bijgewerkt",
      description: `U ontvangt nu meldingen via ${notificationPref === 'sms' ? 'SMS' : 'WhatsApp'}`
    });
  };

  return (
    <MobileLayout title="HVBA Live">
      <div className="space-y-6">
        {/* Page Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-center">Profiel</h1>
        {/* User Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User size={20} />
              Gebruikersinformatie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-lg">
                {user?.firstName[0]}{user?.lastName[0]}
              </div>
              <div>
                <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Name Update */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User size={20} />
              Naam wijzigen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateName} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Voornaam</Label>
                <Input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Voornaam"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Achternaam</Label>
                <Input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Achternaam"
                />
              </div>
              <Button type="submit" className="w-full" variant="judicial">
                Bijwerken
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Email Update */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail size={20} />
              E-mailadres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateEmail} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Nieuw e-mailadres</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="uwmail@rechtbank.nl"
                />
              </div>
              <Button type="submit" className="w-full" variant="judicial">
                Bijwerken
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Password Update */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock size={20} />
              Wachtwoord
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Huidig wachtwoord</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Voer huidig wachtwoord in"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Nieuw wachtwoord</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Voer nieuw wachtwoord in"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Bevestig nieuw wachtwoord</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Bevestig nieuw wachtwoord"
                />
              </div>
              <Button type="submit" className="w-full" variant="judicial">
                Wachtwoord bijwerken
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Notification Preference (only for lawyers) */}
        {user?.role === 'gebruiker' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell size={20} />
                Meldingvoorkeur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notification-pref">Ontvang meldingen via</Label>
                <Select 
                  value={notificationPref} 
                  onValueChange={(value: 'sms' | 'whatsapp') => setNotificationPref(value)}
                >
                  <SelectTrigger id="notification-pref">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleUpdateNotification} className="w-full" variant="judicial">
                Bijwerken
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </MobileLayout>
  );
}
