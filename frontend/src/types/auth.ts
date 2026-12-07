export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface RegisterResponse {
  message: string
  user_id: string
  email: string
}

export interface VerifyOtpResponse {
  message: string
  access_token: string
  token_type: string
  expires_in: number
}

export interface AuthUser {
  name?: string
  email: string
  id?: string
}

export interface loginInput{
  email: string
  password: string
}

export interface loginUser{
  message: string
  access_token: string
  token_type: string
  expires_in: number
}