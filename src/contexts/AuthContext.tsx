import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType, RegisterData } from '@/types/auth';
import { toast } from '@/hooks/use-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
  }
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Mock authentication - in real app, this would be an API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser && password === 'password') {
      const updatedUser = { ...foundUser, lastLogin: new Date().toISOString() };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      toast({
        title: "Login successful",
        description: `Welcome back, ${foundUser.firstName}!`
      });
    } else {
      throw new Error('Invalid credentials');
    }
    
    setIsLoading(false);
  };

  const register = async (userData: RegisterData) => {
    setIsLoading(true);
    
    // Mock registration
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUser: User = {
      id: String(mockUsers.length + 1),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      notificationPreference: userData.notificationPreference,
      role: 'gebruiker', // Default role for new registrations, admin can change later
      isActive: false, // Require admin activation
      createdAt: new Date().toISOString()
    };
    
    mockUsers.push(newUser);
    
    toast({
      title: "Registratie succesvol",
      description: `Welkom, ${newUser.firstName}! Wacht op goedkeuring van de beheerder.`
    });
    
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    toast({
      title: "Logged out",
      description: "You have been successfully logged out."
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}