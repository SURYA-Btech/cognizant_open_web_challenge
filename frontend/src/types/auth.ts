export type UserRole = 'customer' | 'hospital' | 'admin' | 'corporate';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  organization?: string;
  customerId?: string;
  hospitalId?: string;
  corporateId?: string;
  title?: string;
  phone?: string;
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  role?: UserRole;
  rememberMe?: boolean;
}

export interface DemoAccount {
  role: UserRole;
  label: string;
  identifier: string;
  password: string;
  name: string;
  subtitle: string;
}
