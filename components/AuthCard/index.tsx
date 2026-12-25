"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { toJalaali } from "jalaali-js";

/**
 * Shared building blocks for the built-in auth pages (`/login`, `/signup`).
 * The visual language is carried over from the legacy standalone auth
 * service: a centered card, brand header, labeled inputs with lead icons,
 * password visibility toggles, an inline error box that shakes, and a
 * spinner button.
 */

/**
 * Page shell with the centered auth card.
 *
 * Incrementing `shakeCount` replays the card's shake animation (the card
 * remounts through its React key).
 *
 * @param props - Card contents and header texts.
 */
export function AuthCard({
  title,
  subtitle,
  shakeCount = 0,
  children,
}: {
  title: string;
  subtitle: string;
  shakeCount?: number;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="w-full max-w-100 grid justify-items-center gap-4">
        <section
          key={shakeCount}
          className={`w-full bg-white border border-[#e2e8f0] rounded-xl px-7 pt-8 pb-6 ${
            shakeCount > 0 ? "animate-shake" : ""
          }`}
        >
          <header className="flex flex-col items-center gap-2.5 mb-6">
            <div className="flex items-center gap-1 -mr-4">
              <Image
                src="/logo.svg"
                alt="جیب"
                width={50}
                height={50}
                priority
              />
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            </div>
            <p className="text-sm text-secondary">{subtitle}</p>
          </header>
          {children}
        </section>
        <AuthFoot />
      </div>
    </main>
  );
}

/**
 * Card footer line with the current Jalali year.
 */
function AuthFoot() {
  const year = toJalaali(new Date())
    .jy.toString()
    .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  return (
    <p className="text-[11px] text-[#94a3b8] flex justify-center gap-1">
      <span>جیب</span>
      <span className="text-[#cbd5e1]">·</span>
      <span>{year}</span>
    </p>
  );
}

/**
 * A labeled input with a lead icon on the trailing edge. Inputs of type
 * `password` automatically get a show/hide toggle.
 */
export function AuthField({
  label,
  leadIcon,
  ...inputProps
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  leadIcon: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = inputProps.type === "password";
  const type = isPassword && visible ? "text" : inputProps.type;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputProps.id} className="text-[13px] font-semibold">
        {label}
      </label>
      <div className="relative">
        <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[#94a3b8] pointer-events-none grid">
          {leadIcon}
        </span>
        <input
          {...inputProps}
          type={type}
          className="w-full text-sm text-foreground bg-white border border-[#e2e8f0] rounded-lg py-2.5 pr-10 pl-10 focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors placeholder:text-[#94a3b8]"
        />
        {isPassword && (
          <button
            type="button"
            aria-label="نمایش رمز"
            onClick={() => setVisible((v) => !v)}
            className={`absolute top-1/2 left-1 -translate-y-1/2 p-1.5 grid cursor-pointer transition-colors ${
              visible ? "text-primary" : "text-[#94a3b8] hover:text-primary"
            }`}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Inline error message, styled like the legacy auth service error box.
 */
export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="text-[13px] text-red bg-[#fef2f2] border border-[#fee2e2] px-3 py-2.5 rounded-lg">
      {message}
    </p>
  );
}

/**
 * Full-width submit button with loading spinner and success state.
 */
export function AuthButton({
  loading,
  success,
  children,
}: {
  loading?: boolean;
  success?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-2 bg-primary hover:bg-[#35799a] disabled:opacity-70 text-white text-sm font-semibold py-2.75 px-4 rounded-lg cursor-pointer transition-colors"
    >
      {loading && (
        <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
      )}
      <span>
        {success ? "✓" : null}
        {children}
      </span>
    </button>
  );
}

/* ── Lead icons (carried over from the legacy auth pages) ── */

export function UserLeadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function NameLeadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
    </svg>
  );
}

export function LockLeadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function LockDotLeadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      <path d="M12 15v3" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
