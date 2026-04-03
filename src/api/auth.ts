import axios from "axios";
import type { AuthRequest, AuthResponse } from "@/types";

const API_URL = "http://localhost:8080/api/auth";

export const loginRequest = async (credentials: AuthRequest): Promise<AuthResponse> => {
  const { data } = await axios.post<AuthResponse>(`${API_URL}/login`, credentials);
  return data;
};

export const registerRequest = async (credentials: AuthRequest): Promise<AuthResponse> => {
  const { data } = await axios.post<AuthResponse>(`${API_URL}/register`, credentials);
  return data;
};
