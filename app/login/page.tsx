"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AuthButton,
  AuthCard,
  AuthError,
  AuthField,
  LockLeadIcon,
  UserLeadIcon,
} from "@/components/AuthCard";

/**
 * Built-in login page of the merged application.
 *
 * Replaces the external auth service's login screen: same validations,
 * same messages, but the session is opened by this app itself.
 */
function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [signupEnabled, setSignupEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      // Already signed in? Go straight to the app.
      try {
        const me = await fetch("/api/auth/me");
        if (me.ok) {
          location.replace(redirectTo || "/");
          return;
        }
      } catch {
        // ignore — stay on the form
      }
      try {
        const res = await fetch("/api/auth/config");
        const config = await res.json();
        setSignupEnabled(Boolean(config.signup));
      } catch {
        // keep the link hidden when the config is unreachable
      }
    })();
  }, [redirectTo]);

  /**
   * Shows an error and replays the card shake.
   * @param message - The message to display.
   */
  function showError(message: string) {
    setError(message);
    setShakeCount((count) => count + 1);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, redirect: redirectTo }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setSuccess(true);
        setTimeout(() => location.replace(data.redirect || "/"), 350);
      } else {
        showError(data.message || "خطایی رخ داد.");
      }
    } catch {
      showError("اتصال به سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  const signupQuery = redirectTo
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : "";

  return (
    <AuthCard
      title="ورود"
      subtitle="برای ادامه وارد حسابت شو"
      shakeCount={shakeCount}
    >
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="username"
          label="نام کاربری"
          leadIcon={<UserLeadIcon />}
          type="text"
          dir="ltr"
          autoComplete="username"
          autoFocus
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <AuthField
          id="password"
          label="رمز عبور"
          leadIcon={<LockLeadIcon />}
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <AuthError message={error} />

        <br />

        <p className="text-xs text-center">
          با استفاده‌از جیب، شما با{" "}
          <Link href="/privacy" className="text-primary">
            سیاست حریم خصوصی
          </Link>{" "}
          ما موافق می‌کنید.
        </p>

        <AuthButton loading={loading} success={success}>
          {success ? "ورود موفق" : "ورود"}
        </AuthButton>
      </form>

      {signupEnabled && (
        <Link
          href={`/signup${signupQuery}`}
          className="mt-8 flex items-center justify-center gap-2 text-sm text-primary font-bold"
        >
          حساب نداری؟ ثبت‌نام کن!
        </Link>
      )}
    </AuthCard>
  );
}

export default function Login() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
