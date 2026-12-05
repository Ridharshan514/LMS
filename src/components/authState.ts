import { createContext, useContext } from 'react';
import type { User, UserRole } from '../types';

export const ROLE_ROUTES: Record<UserRole, string> = {
  super_admin: '/superadmin',
  manager: '/manager',
  accountant: '/accountant',
  admin: '/admin',
  student: '/student',
};

export interface AuthContextType {
  user: User;
  switchRole: (role: UserRole) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
