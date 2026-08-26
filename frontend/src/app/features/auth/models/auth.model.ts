import { UserRole } from '../../../core/models/user-role.enum';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  department: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}