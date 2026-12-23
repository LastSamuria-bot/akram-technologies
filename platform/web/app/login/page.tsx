"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setMessage("Account created. Check your email and confirm your address before signing in.");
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
      <p className="lead">One sign-in for AkramSite AI, AkramShield AI and AkramBook AI.</p>

      <section className="panel">
        <div className="actions">
          <button type="button" className={mode === "signin" ? "button" : "button secondary"} onClick={() => { setMode("signin"); setMessage(""); }}>
            Sign in
          </button>
          <button type="button" className={mode === "signup" ? "button" : "button secondary"} onClick={() => { setMode("signup"); setMessage(""); }}>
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
        <p className="muted">Use a unique password. Password handling is managed by Supabase Auth.</p>
      </section>

      <p className="muted"><Link href="/">← Back to platform home</Link></p>
    </main>
  );
}
