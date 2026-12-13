"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

import { phoneCountries } from "@/features/placement-test/phone-countries";

const PAGE_SIZE = 20;
const countries = phoneCountries.map(({ code, name }) => ({ code, name }));

function searchKey(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

export function isBrazilCountry(value: string) {
  return ["br", "bra", "brasil", "brazil"].includes(searchKey(value.trim()));
}

export function CountrySelect({ value, onChange, id, placement = "top" }: {
  value: string;
  onChange: (country: string) => void;
  id?: string;
  placement?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = useMemo(() => {
    const term = searchKey(query.trim());
    return countries.filter(({ code, name }) =>
      !term || searchKey(name).includes(term) || code.toLowerCase().includes(term)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  const select = (country: string) => {
    onChange(country);
    setOpen(false);
    setQuery("");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id ?? "country"}-options`}
        aria-label="País do endereço"
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-input bg-background px-3 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className={value ? "text-foreground" : "text-muted-foreground"}>{value || "Selecione o país"}</span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </button>
      {open ? (
        <div className={`absolute inset-x-0 z-50 overflow-hidden rounded-xl border border-border bg-background p-2 shadow-xl ${placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"}`}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
                if (event.key === "Enter" && filtered[0]) { event.preventDefault(); select(filtered[0].name); }
              }}
              placeholder="Busque pelo país"
              aria-label="Buscar país"
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:border-ring"
            />
          </div>
          <div id={`${id ?? "country"}-options`} role="listbox" aria-label="Países" className="mt-2 max-h-44 overflow-y-auto">
            {filtered.slice(0, visibleCount).map(({ code, name }) => (
              <button key={code} type="button" role="option" aria-selected={value === name}
                onClick={() => select(name)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              >
                <span>{name}</span>{value === name ? <Check className="size-4" aria-hidden="true" /> : null}
              </button>
            ))}
            {filtered.length === 0 ? <p className="px-3 py-3 text-sm text-muted-foreground">Nenhum país encontrado.</p> : null}
          </div>
          {filtered.length > visibleCount ? (
            <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
            >Carregar mais países</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
