export type UserRole =
  'Engineer' | 'Manager';

export type Department =
  'Exploration' |
  'Production' |
  'Drilling' |
  'Management';

export const DEPARTMENTS: Department[] = [
  'Exploration',
  'Production',
  'Drilling',
  'Management'
];

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  department: Department;
  jobTitle: string;
  sector: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: User;
}