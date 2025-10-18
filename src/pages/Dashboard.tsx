import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import JudgePortal from './JudgePortal';
import LawyerPortal from './LawyerPortal';
import AdminPortal from './AdminPortal';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'justitie':
      return <JudgePortal />;
    case 'gebruiker':
      return <LawyerPortal />;
    case 'admin':
      return <AdminPortal />;
    default:
      return <Navigate to="/login" replace />;
  }
}