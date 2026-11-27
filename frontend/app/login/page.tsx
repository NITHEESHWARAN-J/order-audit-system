
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(userEmail: string, userPassword: string) {
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await signIn(email, password);
  }

  async function handleDemoLogin() {
    const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
    const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

    if (!demoEmail || !demoPassword) {
      setError("Demo account is not configured yet.");
      return;
    }

    await signIn(demoEmail, demoPassword);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl"
      >
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
            📦
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Order-to-Audit System
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Smart manufacturing management
          </p>
        </div>

        <label className="mb-2 block text-sm font-semibold">
          Email
        </label>

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="mb-4 w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
        />

        <label className="mb-2 block text-sm font-semibold">
          Password
        </label>

        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="mb-4 w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-orange-500"
        />

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-orange-600 p-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">OR</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full rounded-lg border-2 border-orange-600 p-3 font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
        >
          {loading ? "Please wait..." : "Enter Demo"}
        </button>

        <p className="mt-5 text-center text-xs text-slate-400">
          Demo access is intended for evaluation purposes.
        </p>
      </form>
    </main>
  );
}
