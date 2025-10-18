import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserRole } from '@/types/auth';

interface RoleSelectorProps {
  currentRole: UserRole;
  onRoleChange: (newRole: UserRole) => void;
  disabled?: boolean;
}

export function RoleSelector({ currentRole, onRoleChange, disabled }: RoleSelectorProps) {
  return (
    <Select value={currentRole} onValueChange={onRoleChange} disabled={disabled}>
      <SelectTrigger className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="admin">Admin</SelectItem>
        <SelectItem value="justitie">Justitie</SelectItem>
        <SelectItem value="gebruiker">Gebruiker</SelectItem>
      </SelectContent>
    </Select>
  );
}