import type { UserRole, RolePermissions } from '../routes/roles';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface JWTHeader {
  alg: string;
  typ: string;
}

export interface JWTPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  iat: number;
  exp: number;
  iss: string;
}

export interface DecodedJWT {
  header: JWTHeader;
  payload: JWTPayload;
  signature: string;
  rawToken: string;
  isExpired: boolean;
}

export type StorageType = 'localStorage' | 'sessionStorage';
