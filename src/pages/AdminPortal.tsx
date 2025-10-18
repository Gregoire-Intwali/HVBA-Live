import { useState } from 'react';
import { MobileLayout } from '@/components/MobileLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RoleSelector } from '@/components/RoleSelector';
import { CsvUploader } from '@/components/CsvUploader';
import { Users, Shield, UserCheck, UserX, Settings, Upload, Search, Bell, KeyRound } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, UserRole } from '@/types/auth';
import { Case } from '@/types/case';
import { toast } from '@/hooks/use-toast';

// Mock users data (in real app, this would come from Supabase)
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@court.gov',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    phone: '+31612345678',
    isActive: true,
    createdAt: '2024-01-01',
    lastLogin: '2024-03-15T10:30:00'
  },
  {
    id: '2',
    email: 'judge@court.gov',
    firstName: 'Judge',
    lastName: 'Smith',
    role: 'justitie',
    phone: '+31687654321',
    isActive: true,
    createdAt: '2024-01-01',
    lastLogin: '2024-03-14T09:15:00'
  },
  {
    id: '3',
    email: 'lawyer@firm.com',
    firstName: 'Lawyer',
    lastName: 'Johnson',
    role: 'gebruiker',
    phone: '+31698765432',
    notificationPreference: 'whatsapp',
    isActive: true,
    createdAt: '2024-01-01',
    lastLogin: '2024-03-15T14:20:00'
  },
  {
    id: '4',
    email: 'judge2@court.gov',
    firstName: 'Sarah',
    lastName: 'Williams',
    role: 'justitie',
    phone: '+31687654322',
    isActive: false,
    createdAt: '2024-01-02',
    lastLogin: '2024-03-10T08:00:00'
  },
  {
    id: '5',
    email: 'lawyer2@firm.com',
    firstName: 'Michael',
    lastName: 'Brown',
    role: 'gebruiker',
    phone: '+31698765433',
    notificationPreference: 'sms',
    isActive: true,
    createdAt: '2024-01-03',
    lastLogin: '2024-03-13T16:45:00'
  }
];

export default function AdminPortal() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [cases, setCases] = useState<Case[]>([]);
  const [nameFilter, setNameFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'lastLogin' | 'createdAt'>('name');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editFormData, setEditFormData] = useState({ email: '', firstName: '', lastName: '' });
  
  // Notification settings
  const [notifyOnStart, setNotifyOnStart] = useState(true);
  const [notifyOnVolledig, setNotifyOnVolledig] = useState(true);
  const [notifyOnRestart, setNotifyOnRestart] = useState(true);

  const toggleUserStatus = (userId: string) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId ? { ...user, isActive: !user.isActive } : user
      )
    );
    
    const user = users.find(u => u.id === userId);
    toast({
      title: user?.isActive ? "Gebruiker gedeactiveerd" : "Gebruiker geactiveerd",
      description: `${user?.firstName} ${user?.lastName} is ${user?.isActive ? 'gedeactiveerd' : 'geactiveerd'}`
    });
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId ? { ...user, role: newRole } : user
      )
    );
    
    const user = users.find(u => u.id === userId);
    toast({
      title: "Rol bijgewerkt",
      description: `${user?.firstName} ${user?.lastName} is nu ${getRoleName(newRole)}`
    });
  };

  const handleCasesImported = (importedCases: Case[]) => {
    setCases(prev => [...prev, ...importedCases]);
  };

  const openEditDialog = (user: User) => {
    setEditingUser(user);
    setEditFormData({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    });
  };

  const handleSaveEdit = () => {
    if (editingUser) {
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === editingUser.id
            ? { ...user, ...editFormData }
            : user
        )
      );
      toast({
        title: "Gebruiker bijgewerkt",
        description: "De gebruikersgegevens zijn succesvol bijgewerkt"
      });
      setEditingUser(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const searchTerm = nameFilter.toLowerCase();
    const matchesSearch = (
      user.firstName.toLowerCase().includes(searchTerm) ||
      user.lastName.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
    );
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && user.isActive) || 
      (statusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'name') {
      return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
    } else if (sortBy === 'lastLogin') {
      const aTime = a.lastLogin ? new Date(a.lastLogin).getTime() : 0;
      const bTime = b.lastLogin ? new Date(b.lastLogin).getTime() : 0;
      return bTime - aTime; // Most recent first
    } else if (sortBy === 'createdAt') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Most recent first
    }
    return 0;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'justitie': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'gebruiker': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleName = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'justitie': return 'Justitie';
      case 'gebruiker': return 'Gebruiker';
      default: return role;
    }
  };

  const getStats = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive).length;
    const judges = users.filter(u => u.role === 'justitie').length;
    const lawyers = users.filter(u => u.role === 'gebruiker').length;
    
    return { totalUsers, activeUsers, judges, lawyers };
  };

  const stats = getStats();

  return (
    <MobileLayout title="HVBA Live">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Shield size={20} className="sm:w-6 sm:h-6" />
            <h2 className="text-lg sm:text-xl font-bold">Adminpaneel</h2>
          </div>
        </div>


        {/* Tabs */}
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="users" className="text-xs sm:text-sm">Beheren</TabsTrigger>
            <TabsTrigger value="cases" className="text-xs sm:text-sm">Importeer zaken</TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs sm:text-sm">Notificatie beheer</TabsTrigger>
          </TabsList>
          
          <TabsContent value="users" className="space-y-4">
            {/* Filters */}
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="name-filter" className="text-sm font-medium flex items-center gap-2">
                  <Search size={16} className="text-primary" />
                  Zoek op naam
                </Label>
                <Input
                  id="name-filter"
                  placeholder="Zoek gebruikers..."
                  value={nameFilter}
                  onChange={(e) => setNameFilter(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="role-filter" className="text-sm font-medium">Rol</Label>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger id="role-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle rollen</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="justitie">Justitie</SelectItem>
                      <SelectItem value="gebruiker">Gebruiker</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status-filter" className="text-sm font-medium">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger id="status-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle statussen</SelectItem>
                      <SelectItem value="active">Actief</SelectItem>
                      <SelectItem value="inactive">Inactief</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sort-filter" className="text-sm font-medium">Sorteren</Label>
                  <Select value={sortBy} onValueChange={(value: 'name' | 'lastLogin' | 'createdAt') => setSortBy(value)}>
                    <SelectTrigger id="sort-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Naam</SelectItem>
                      <SelectItem value="lastLogin">Laatste login</SelectItem>
                      <SelectItem value="createdAt">Lid sinds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Users List */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Users size={20} className="text-primary" />
                <h3 className="font-semibold text-lg">Alle gebruikers</h3>
                <Badge variant="secondary">{filteredUsers.length}</Badge>
              </div>
              
              <div className="space-y-3">
                {filteredUsers.map((user) => (
                  <Card key={user.id} className="shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium shrink-0">
                            {user.firstName[0]}{user.lastName[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base leading-tight">
                              {user.firstName} {user.lastName}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground truncate">
                              {user.email}
                            </p>
                            {user.phone && (
                              <p className="text-xs text-muted-foreground">
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge className={getRoleColor(user.role)}>
                          {getRoleName(user.role)}
                        </Badge>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge variant={user.isActive ? "default" : "secondary"}>
                          {user.isActive ? "Actief" : "Inactief"}
                        </Badge>
                      </div>
                      
                      {user.notificationPreference && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Notificaties:</span>
                          <span className="capitalize">{user.notificationPreference}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Lid sinds:</span>
                        <span>{new Date(user.createdAt).toLocaleDateString('nl-NL')}</span>
                      </div>
                      
                      {user.lastLogin && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Laatste login:</span>
                          <span>{new Date(user.lastLogin).toLocaleDateString('nl-NL', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}</span>
                        </div>
                      )}
                      
                      <div className="space-y-2 pt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <span className="text-sm text-muted-foreground">Rol:</span>
                          <div className="w-full sm:w-32">
                            <RoleSelector
                              currentRole={user.role}
                              onRoleChange={(newRole) => updateUserRole(user.id, newRole)}
                            />
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Button
                            onClick={() => toggleUserStatus(user.id)}
                            variant={user.isActive ? "case-danger" : "case-action"}
                            size="sm"
                            className="flex-1"
                          >
                            {user.isActive ? (
                              <>
                                <UserX size={16} />
                                <span className="hidden sm:inline">Deactiveren</span>
                                <span className="sm:hidden">Deactiveer</span>
                              </>
                            ) : (
                              <>
                                <UserCheck size={16} />
                                <span className="hidden sm:inline">Activeren</span>
                                <span className="sm:hidden">Activeer</span>
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="px-3 sm:w-auto"
                            onClick={() => openEditDialog(user)}
                          >
                            <Settings size={16} />
                            <span className="ml-2 sm:hidden">Bewerken</span>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="cases" className="space-y-4">
            <div className="flex items-center gap-2">
              <Upload size={20} className="text-primary" />
              <h3 className="font-semibold text-lg">Importeer zaken</h3>
            </div>
            
            <CsvUploader onCasesImported={handleCasesImported} />
            
            {cases.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Geïmporteerde Zaken ({cases.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {cases.slice(0, 5).map((case_) => (
                      <div key={case_.id} className="flex justify-between items-center p-2 bg-muted/30 rounded">
                        <div className="text-sm">
                          <p className="font-medium">{case_.caseName}</p>
                          <p className="text-muted-foreground">{case_.rolNumber} - {case_.date} {case_.hour}</p>
                        </div>
                        <Badge variant="outline">Ingepland</Badge>
                      </div>
                    ))}
                    {cases.length > 5 && (
                      <p className="text-sm text-muted-foreground text-center">
                        ... en {cases.length - 5} meer
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-4">
            <div className="flex items-center gap-2">
              <Bell size={20} className="text-primary" />
              <h3 className="font-semibold text-lg">Notificatie instellingen</h3>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Wanneer notificaties versturen?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="notify-start" 
                    checked={notifyOnStart}
                    onCheckedChange={(checked) => {
                      setNotifyOnStart(checked as boolean);
                      toast({
                        title: "Instelling bijgewerkt",
                        description: `Notificaties bij het starten van een zaak zijn ${checked ? 'ingeschakeld' : 'uitgeschakeld'}`
                      });
                    }}
                  />
                  <Label 
                    htmlFor="notify-start" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Notificatie bij het indrukken van start van zaak
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="notify-volledig" 
                    checked={notifyOnVolledig}
                    onCheckedChange={(checked) => {
                      setNotifyOnVolledig(checked as boolean);
                      toast({
                        title: "Instelling bijgewerkt",
                        description: `Notificaties bij het markeren als volledig zijn ${checked ? 'ingeschakeld' : 'uitgeschakeld'}`
                      });
                    }}
                  />
                  <Label 
                    htmlFor="notify-volledig" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Notificatie bij het indrukken van volledig
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="notify-restart" 
                    checked={notifyOnRestart}
                    onCheckedChange={(checked) => {
                      setNotifyOnRestart(checked as boolean);
                      toast({
                        title: "Instelling bijgewerkt",
                        description: `Notificaties bij het herstarten van een zaak zijn ${checked ? 'ingeschakeld' : 'uitgeschakeld'}`
                      });
                    }}
                  />
                  <Label 
                    htmlFor="notify-restart" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Notificatie bij herstarten van een zaak
                  </Label>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>
                    <strong>Let op:</strong> Deze instellingen bepalen wanneer gebruikers automatisch notificaties ontvangen 
                    voor zaken waar zij zich voor hebben ingeschreven.
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Start van zaak: Notificatie wanneer een rechter een zaak start</li>
                    <li>Volledig: Notificatie wanneer een rechter een zaak als volledig markeert</li>
                    <li>Herstart: Notificatie wanneer een rechter een voltooide zaak herstart</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit User Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Gebruiker bewerken</DialogTitle>
              <DialogDescription>
                Wijzig de gegevens van de gebruiker
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-firstName">Voornaam</Label>
                <Input
                  id="edit-firstName"
                  value={editFormData.firstName}
                  onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-lastName">Achternaam</Label>
                <Input
                  id="edit-lastName"
                  value={editFormData.lastName}
                  onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">E-mail</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                />
              </div>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  toast({
                    title: "Wachtwoord reset",
                    description: "Er is een wachtwoord reset link verstuurd naar het e-mailadres van de gebruiker"
                  });
                }}
              >
                <KeyRound size={16} />
                Reset wachtwoord
              </Button>
              <div className="flex gap-2">
                <Button onClick={() => setEditingUser(null)} variant="outline" className="flex-1">
                  Annuleren
                </Button>
                <Button onClick={handleSaveEdit} variant="judicial" className="flex-1">
                  Opslaan
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MobileLayout>
  );
}