
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { loginAdmin } from "../services/admin.service";

export function useAdminLoginViewModel() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = useCallback(async () => {
    if (submitting) return;

    setError(null);
    setSubmitting(true);

    try {
      await loginAdmin({
        email,
        password,
      });

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }, [email, password, submitting, router]);

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    submitting,
    error,
    handleLogin,
  };
}
