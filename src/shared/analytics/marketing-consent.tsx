"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { getMarketingChoice, setMarketingChoice } from "./meta-pixel";

export function MarketingConsent() {
  const checkout = usePathname() === "/checkout";
  const choice = useSyncExternalStore(
    (notify) => {
      window.addEventListener("veli:marketing-consent", notify);
      return () => window.removeEventListener("veli:marketing-consent", notify);
    },
    getMarketingChoice,
    () => "loading",
  );
  if (choice !== null) return null;

  const choose = (accepted: boolean) => {
    setMarketingChoice(accepted);
  };
  return (
    <div role="dialog" aria-label="Escolha de cookies" className={`${checkout ? "relative my-3" : "fixed inset-x-4 bottom-4"} z-[100] mx-auto max-w-2xl rounded-xl border bg-background p-5 text-foreground shadow-xl`}>
      <p className="text-sm">Usamos cookies de marketing para medir visitas e matrículas com a Meta. Você pode aceitar ou recusar.</p>
      <div className="mt-3 flex justify-end gap-3 text-sm font-semibold">
        <button type="button" className="rounded-lg border px-4 py-2" onClick={() => choose(false)}>Recusar</button>
        <button type="button" className="rounded-lg bg-primary px-4 py-2 text-primary-foreground" onClick={() => choose(true)}>Aceitar</button>
      </div>
    </div>
  );
}
