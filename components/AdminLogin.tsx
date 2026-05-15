"use client";

import { FormEvent, useState } from "react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (!response.ok) {
      setError("Senha inválida.");
      setLoading(false);
      return;
    }
    window.location.reload();
  }

  return (
    <main className="section-shell grid min-h-screen place-items-center">
      <form onSubmit={handleSubmit} className="glass-card w-full max-w-md rounded-[2rem] p-8">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 font-display text-4xl text-cream">Música Eterna</h1>
        <p className="mt-3 text-sm leading-7 text-muted">Digite a senha administrativa para acessar os pedidos.</p>
        <label className="mt-6 block">
          <span className="label">Senha</span>
          <input
            className="field"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error ? <p className="mt-4 text-sm text-red-200">{error}</p> : null}
        <button type="submit" className="gold-button mt-6 w-full" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
