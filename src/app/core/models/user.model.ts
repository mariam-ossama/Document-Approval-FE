
export type UserRole = 'Engineer' | 'Manager';

export type Department =
  | 'Exploration'
  | 'Production'
  | 'Drilling'
  | 'Management';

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

export interface DemoUser extends User {
  password: string;
  sampleAsset: string;
  sampleDescription: string;
  icon: string;
}