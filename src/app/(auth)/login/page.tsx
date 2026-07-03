"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Email ou senha inválidos.");
      return;
    }
    router.push("/dashboard/visao-geral");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-xl border border-border bg-card p-8"
      >
        <div className="mb-6">
          <div className="font-sans text-lg font-extrabold tracking-tight text-white">
            SEMANTIX
          </div>
          <div className="mt-1 font-mono text-[10px] font-medium tracking-[0.14em] text-[#7C3AED]">
            COCKPIT · INTEGRAÇÃO
          </div>
        </div>

        <label className="mb-1 block font-sans text-xs text-muted-foreground">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-[#7C3AED]"
        />

        <label className="mb-1 block font-sans text-xs text-muted-foreground">Senha</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-4 w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-[#7C3AED]"
        />

        {error && <p className="mb-4 text-xs text-[#F87171]">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full bg-[#7C3AED] hover:bg-[#6D28D9]">
          {loading ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </main>
  );
}
