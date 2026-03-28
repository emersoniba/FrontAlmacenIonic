
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: any;
}

export interface RegisterRequest {
  username: string;
  password: string;
  password2: string;
  persona_ci?: string;
}