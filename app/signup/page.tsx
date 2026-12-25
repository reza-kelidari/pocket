"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AuthButton,
  AuthCard,
  AuthError,
  AuthField,
  LockDotLeadIcon,
  LockLeadIcon,
  NameLeadIcon,
  UserLeadIcon,
} from "@/components/AuthCard";

/**
 * Built-in signup page of the merged application.
 *
 * Only reachable while registration is open (`SIGNUP=true`); otherwise the
 * visitor is sent back to the login page, mirroring the legacy auth
 * service's behavior.
 */
function SignupForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "";

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/config");
        const config = await res.json();
        if (!config.signup)
          location.replace(
            redirectTo
              ? `/login?redirect=${encodeURIComponent(redirectTo)}`
              : "/login",
          );
      } catch {
        // if the config is unreachable, let the server reject the submit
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
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username,
          password,
          confirm,
          redirect: redirectTo,
        }),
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

  return (
    <AuthCard
      title="ثبت‌نام"
      subtitle="یه حساب برای خودت بساز"
      shakeCount={shakeCount}
    >
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="s-name"
          label="نام نمایشی"
          leadIcon={<NameLeadIcon />}
          type="text"
          autoComplete="name"
          placeholder="مثلاً رضا"
          autoFocus
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <AuthField
          id="s-username"
          label="نام کاربری"
          leadIcon={<UserLeadIcon />}
          type="text"
          dir="ltr"
          autoComplete="username"
          placeholder="reza_k"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <AuthField
          id="s-password"
          label="رمز عبور"
          leadIcon={<LockLeadIcon />}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <AuthField
          id="s-confirm"
          label="تکرار رمز عبور"
          leadIcon={<LockDotLeadIcon />}
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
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
          {success ? " حساب ساخته شد" : "ساخت حساب"}
        </AuthButton>
      </form>

      <Link
        href={
          redirectTo
            ? `/login?redirect=${encodeURIComponent(redirectTo)}`
            : "/login"
        }
        className="mt-8 flex items-center justify-center gap-2 text-sm text-primary font-bold"
      >
        حساب داری؟ وارد شو!
      </Link>
    </AuthCard>
  );
}

export default function Signup() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
