import api from "../lib/api";
import type { ApiResponse } from "../types/api";
import type {
  LoginPayload,
  RegisterPayload,
  User,
} from "../types/auth";

interface AuthResponse {
  user: User;
}

export async function registerUser(
  payload: RegisterPayload
): Promise<User> {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/register",
    payload
  );

  if (!response.data.data?.user) {
    throw new Error("Invalid registration response.");
  }

  return response.data.data.user;
}

export async function loginUser(
  payload: LoginPayload
): Promise<User> {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    payload
  );

  if (!response.data.data?.user) {
    throw new Error("Invalid login response.");
  }

  return response.data.data.user;
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<ApiResponse<AuthResponse>>(
    "/auth/me"
  );

  if (!response.data.data?.user) {
    throw new Error("Invalid authentication response.");
  }

  return response.data.data.user;
}

export async function logoutUser(): Promise<void> {
  await api.post("/auth/logout");
}
