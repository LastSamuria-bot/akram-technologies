"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const supabase = createClient();
      const result =
        mode === "signin"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password });

      if (result.error) throw result.error;

      setMessage(
        mode === "signin"
          ? "Signed in. Your account session is now active in this browser."
          : "Account request submitted. Check your email if confirmation is enabled in Supabase."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <p className="eyebrow">AKRAM TECHNOLOGIES · ACCOUNT</p>
      <h1>{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
      <p className="lead">One sign-in for the Akram Technologies platform.</p>

      <section className="panel">
        <div className="actions">
          <button className={mode === "signin" ? "button" : "button secondary"} onClick={() => { setMode("signin"); setMessage(""); }}>
            Sign in
          </button>
          <button className={mode === "signup" ? "button" : "button secondary"} onClick={() => { setMode("signup"); setMessage(""); }}>
            Create account
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Password
            <input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        {message && <p className="notice" role="status">{message}</p>}
        <p className="muted">Supabase project settings are required before sign-in can work. No passwords are stored in this application code.</p>
      </section>

      <p className="muted"><Link href="/">← Back to platform home</Link></p>
    </main>
  );
}
