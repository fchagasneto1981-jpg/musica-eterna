"use client";

import { useState } from "react";

type CheckoutButtonProps = {
  packageId: string;
  children: React.ReactNode;
  className?: string;
};

export function CheckoutButton({ packageId, children, className = "" }: CheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    try {
      setIsLoading(true);
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId })
      });
      const data = (await response.json()) as { init_point?: string; error?: string };
      if (!response.ok || !data.init_point) {
        throw new Error(data.error ?? "Não foi possível iniciar o pagamento.");
      }
      window.location.href = data.init_point;
    } catch (error) {
      alert(error instanceof Error ? error.message : "Não foi possível iniciar o pagamento.");
      setIsLoading(false);
    }
  }

  return (
    <button type="button" onClick={handleClick} disabled={isLoading} className={`gold-button w-full disabled:cursor-wait disabled:opacity-70 ${className}`}>
      {isLoading ? "Abrindo pagamento seguro..." : children}
    </button>
  );
}
