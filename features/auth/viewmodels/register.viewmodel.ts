
import type {
  RegisterInput,
  AuthResponse,
} from "@/features/auth/types/auth.types";

import { validateRegisterInput } from "@/features/auth/validations/auth.validation";

export async function registerViewModel(
  input: RegisterInput
): Promise<AuthResponse> {
  const validationError = validateRegisterInput(input);

  if (validationError) {
    throw new Error(validationError);
  }

  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data: AuthResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed.");
  }

  return data;
}
