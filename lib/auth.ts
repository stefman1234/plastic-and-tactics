import { auth } from '@/auth';
import { UserRole } from '@/types';

export async function getSession() {
  return await auth();
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }
  return session.user;
}

export async function requireRole(roles: UserRole[]) {
  const session = await getSession();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const userRole = (session.user as any).role as UserRole;
  if (!roles.includes(userRole)) {
    throw new Error('Forbidden: Insufficient permissions');
  }

  return session.user;
}

export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole);
}

export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'admin';
}

export function isStaffOrAdmin(userRole: UserRole): boolean {
  return userRole === 'admin' || userRole === 'staff';
}
