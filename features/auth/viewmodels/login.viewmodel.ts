
import type {
  LoginInput,
  AuthResponse,
} from "@/features/auth/types/auth.types";

import { validateLoginInput } from "@/features/auth/validations/auth.validation";

export async function loginViewModel(
  input: LoginInput
): Promise<AuthResponse> {
  const validationError = validateLoginInput(input);

  if (validationError) {
    throw new Error(validationError);
  }

  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data: AuthResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed.");
  }

  return data;
}
