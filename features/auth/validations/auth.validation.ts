
import type {
  LoginInput,
  RegisterInput,
} from "@/features/auth/types/auth.types";

export function validateLoginInput(input: LoginInput): string | null {
  if (!input.email?.trim()) {
    return "Email is required.";
  }

  if (!input.password) {
    return "Password is required.";
  }

  return null;
}

export function validateRegisterInput(
  input: RegisterInput
): string | null {
  if (!input.username?.trim()) {
    return "Username is required.";
  }

  if (input.username.trim().length < 3) {
    return "Username must be at least 3 characters.";
  }

  if (!input.email?.trim()) {
    return "Email is required.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return "Please enter a valid email.";
  }

  if (!input.password) {
    return "Password is required.";
  }

  if (input.password.length < 6) {
    return "Password must be at least 6 characters.";
  }

  return null;
}
