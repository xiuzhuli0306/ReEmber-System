"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(payload?.error || "Could not send reset code.");
        return;
      }

      // Redirect to reset-password page with email pre-filled
      router.push(
        `/reset-password?email=${encodeURIComponent(email.trim())}`
      );
    } catch (_error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>Forgot Password</h1>
      <p className="muted">
        Enter the email you registered with. We will send a verification code
        to reset your password.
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
      <div className="row between">
        <button
          type="submit"
          disabled={loading || !email.trim()}
        >
          {loading ? "Sending..." : "Send Reset Code"}
        </button>
        <Link href="/login" className="link">
          Back to Login
        </Link>
      </div>

      <div className="spacer" />
      {error ? <div className="error">{error}</div> : null}
    </form>
  );
}
