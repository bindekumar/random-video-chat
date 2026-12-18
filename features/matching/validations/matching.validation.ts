
import type { MatchingInput } from "@/features/matching/types/matching.types";

export function validateMatchingInput(
  input: MatchingInput
): string | null {
  if (!input.agreedToTerms) {
    return "Please agree to the Terms and Community Guidelines.";
  }

  if (!input.gender) {
    return "Please select your gender.";
  }

  return null;
}
