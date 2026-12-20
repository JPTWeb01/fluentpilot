export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  english_level: EnglishLevel | null;
}

export type EnglishLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface ProfileUpdate {
  english_level: EnglishLevel;
}
