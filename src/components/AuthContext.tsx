import React, { useState } from 'react';
import type { User, UserRole } from '../types';
import { AuthContext } from './authState';

/**
 * Portfolio-safe demonstration authentication provider.
 *
 * In the private production application, authentication is backed by Supabase Auth
 * with bounded jittered retries (`src/lib/authRetry.ts`), cached profile recovery,
 * and server-enforced Row-Level Security (RLS). This showcase provider simulates
 * the five RBAC roles locally without connecting to any backend or database.
 */
const DEMO_USERS: Record<UserRole, User> = {
  student: { id: 'demo-student-01', email: 'student@example.com', full_name: 'Demo Student', role: 'student' },
  admin: { id: 'demo-admin-01', email: 'coordinator@example.com', full_name: 'Demo Coordinator', role: 'admin' },
  manager: { id: 'demo-manager-01', email: 'manager@example.com', full_name: 'Demo Manager', role: 'manager' },
  accountant: { id: 'demo-accountant-01', email: 'accountant@example.com', full_name: 'Demo Accountant', role: 'accountant' },
  super_admin: { id: 'demo-superadmin-01', email: 'superadmin@example.com', full_name: 'Demo Super Admin', role: 'super_admin' },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(DEMO_USERS.student);

  const switchRole = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
  };

  return (
    <AuthContext.Provider value={{ user, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};
