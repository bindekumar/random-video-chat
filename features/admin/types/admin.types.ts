
export interface AdminLoginCredentials {
  email: string;
  password: string;
}

export interface AdminUser {
  id?: string;
  username?: string;
  email?: string;
  role?: string;
}

export interface AdminLoginResponse {
  success?: boolean;
  message?: string;
  token?: string;
  user?: AdminUser;
}

export interface AdminLoginState {
  email: string;
  password: string;
  showPassword: boolean;
  submitting: boolean;
  error: string | null;
}
