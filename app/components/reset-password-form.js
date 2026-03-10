"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = (searchParams.get("email") || "").trim();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          new_password: newPassword
        })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(payload?.error || "Password reset failed.");
        return;
      }

      // Success — redirect to login
      router.push(
        `/login?email=${encodeURIComponent(email.trim())}&reset=1`
      );
    } catch (_error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload?.error || "Could not resend code.");
        return;
      }
      setInfo("A new verification code has been sent to your email.");
    } catch (_error) {
      setError("Network error while resending code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>Reset Password</h1>
      <p className="muted">
        Enter the verification code sent to your email and choose a new password.
      </p>

      <div className="spacer" />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
      />

      <div className="spacer" />
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="6-digit verification code"
        required
      />

      <div className="spacer" />
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="New password (min 8 characters)"
        required
      />

      <div className="spacer" />
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirm new password"
        required
      />

      <div className="spacer" />
      <div className="row between">
        <button
          type="submit"
          disabled={
            loading ||
            !email.trim() ||
            !code.trim() ||
            !newPassword ||
            !confirmPassword
          }
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
        <button
          className="secondary"
          type="button"
          disabled={resending || !email.trim()}
          onClick={handleResendCode}
        >
          {resending ? "Resending..." : "Resend Code"}
        </button>
      </div>

      <div className="spacer" />
      <div className="row between">
        <Link href="/login" className="link">Back to Login</Link>
        <Link href="/forgot-password" className="link">Try Different Email</Link>
      </div>

      <div className="spacer" />
      {info ? <div className="notice">{info}</div> : null}
      {error ? <div className="error">{error}</div> : null}
    </form>
  );
}
