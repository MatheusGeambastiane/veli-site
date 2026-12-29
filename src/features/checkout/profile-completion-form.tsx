"use client";

import { FormEvent, MouseEvent, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkoutService } from "@/features/checkout/services/checkout-service";
import { CompactSwitch } from "@/features/checkout/compact-switch";
import { CountrySelect, isBrazilCountry } from "@/features/checkout/country-select";
import type {
  HotsiteAuthenticatedUser,
  UpdateHotsiteUserPayload,
} from "@/shared/types";

const stateOptions = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

type ProfileForm = {
  firstName: string;
  lastName: string;
  cpf: string;
  passport: string;
  foreignWithoutCpf: boolean;
  isBrazilResident: boolean;
  phone: string;
  cep: string;
  address: string;
  addressNumber: string;
  province: string;
  city: string;
  state: string;
  country: string;
};

type ProfileCompletionFormProps = {
  optionalCep?: boolean;
  onStageChange?: (stage: "identity" | "address") => void;
  user: HotsiteAuthenticatedUser;
  submitting: boolean;
  error: string | null;
  submitLabel?: string;
  description?: string;
  onSubmit: (payload: UpdateHotsiteUserPayload) => void | Promise<void>;
};

function formatCpf(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function getLocalPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("55") && digits.length > 11
    ? digits.slice(2)
    : digits;
}

function formatPhone(value: string) {
  return getLocalPhone(value)
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d)(\d{4})$/, "$1-$2");
}

function formatCep(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function getInitialForm(user: HotsiteAuthenticatedUser): ProfileForm {
  return {
    firstName: user.first_name ?? "",
    lastName: user.last_name ?? "",
    cpf: formatCpf(user.tax_id ?? ""),
    passport: user.passport ?? "",
    foreignWithoutCpf: user.is_foreign_without_cpf ?? false,
    isBrazilResident: user.is_brazil_resident ?? true,
    phone:
      user.is_foreign_without_cpf && user.is_brazil_resident === false
        ? user.phone ?? ""
        : formatPhone(user.phone ?? ""),
    cep: formatCep(user.cep ?? user.zip_code ?? ""),
    address: user.address ?? "",
    addressNumber: user.address_number ?? "",
    province: user.province ?? "",
    city: user.city ?? "",
    state: user.state ?? "",
    country: user.country || "Brasil",
  };
}

export function ProfileCompletionForm({
  user,
  submitting,
  error,
  optionalCep = false,
  onStageChange,
  submitLabel = "Salvar perfil e criar pedido",
  description = "Precisamos destes dados para concluir sua matrícula e criar o pedido.",
  onSubmit,
}: ProfileCompletionFormProps) {
  const [form, setForm] = useState(() => getInitialForm(user));
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [countryError, setCountryError] = useState(false);
  const [stage, setStage] = useState<"identity" | "address">("identity");

  const handleContinue = (event: MouseEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.form?.reportValidity()) {
      return;
    }

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      (!form.foreignWithoutCpf && form.cpf.replace(/\D/g, "").length !== 11) ||
      (form.foreignWithoutCpf && form.isBrazilResident && !form.passport.trim()) ||
      form.phone.replace(/\D/g, "").length <
        (!isBrazilCountry(form.country) ? 6 : 10)
    ) {
      return;
    }

    setStage("address");
    onStageChange?.("address");
  };

  const handleCepBlur = async () => {
    if (!isBrazilCountry(form.country)) return;
    const cep = form.cep.replace(/\D/g, "");

    if (cep.length !== 8) {
      return;
    }

    setCepLoading(true);
    setCepError(null);

    try {
      const data = await checkoutService.lookupCep(cep);
      setForm((current) => current.cep !== form.cep || !isBrazilCountry(current.country) ? current : ({
        ...current,
        address: data.logradouro || current.address,
        province: data.bairro || current.province,
        city: data.localidade || current.city,
        state: data.uf || current.state,
      }));
    } catch {
      setCepError("Não foi possível consultar esse CEP. Preencha o endereço manualmente.");
    } finally {
      setCepLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage !== "address") return;
    if (optionalCep && form.foreignWithoutCpf && form.isBrazilResident && !form.passport.trim()) {
      setStage("identity");
      onStageChange?.("identity");
      return;
    }
    if (!form.country.trim()) { setCountryError(true); return; }
    const cpf = form.cpf.replace(/\D/g, "");
    const phone = getLocalPhone(form.phone);
    const cep = isBrazilCountry(form.country) ? form.cep.replace(/\D/g, "") : form.cep.trim();

    void onSubmit({
      first_name: form.firstName.trim(),
      last_name: form.lastName.trim(),
      cpf: form.foreignWithoutCpf ? "" : cpf,
      passport:
        form.foreignWithoutCpf && form.isBrazilResident
          ? form.passport.trim()
          : "",
      is_foreign_without_cpf: form.foreignWithoutCpf,
      is_brazil_resident: form.isBrazilResident,
      phone:
        !isBrazilCountry(form.country)
          ? form.phone.trim()
          : `+55${phone}`,
      cep,
      zip_code: cep,
      address: form.address.trim(),
      address_number: form.addressNumber.trim(),
      province: form.province.trim(),
      city: form.city.trim(),
      state: form.state,
      country: form.country.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[1.4rem] border border-border bg-white p-5 shadow-sm"
    >
      <div>
        <p className="font-heading text-2xl font-semibold text-foreground">
          {stage === "identity" ? "Confirme seus dados" : "Complete seu endereço"}
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {stage === "identity"
            ? description
            : "Informe o CEP para preenchermos a maior parte do endereço."}
        </p>
        <p className="mt-3 text-xs font-semibold text-primary">
          {stage === "identity" ? "Dados pessoais · 1 de 2" : "Endereço · 2 de 2"}
        </p>
      </div>

      {user.linked_existing_user ? (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-600/20 bg-emerald-600/5 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          Sua conta existente foi vinculada ao Google com sucesso.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {stage === "identity" ? (
        <fieldset disabled={submitting} className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome">
          <Input
            required
            autoComplete="given-name"
            value={form.firstName}
            onChange={(event) =>
              setForm((current) => ({ ...current, firstName: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <Field label="Sobrenome">
          <Input
            required
            autoComplete="family-name"
            value={form.lastName}
            onChange={(event) =>
              setForm((current) => ({ ...current, lastName: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <div className="space-y-2">
          {!form.foreignWithoutCpf ? (
            <Field label="CPF">
              <Input
                required
                inputMode="numeric"
                maxLength={14}
                pattern="\d{3}\.\d{3}\.\d{3}-\d{2}"
                title="Digite os 11 números do CPF"
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(event) =>
                  setForm((current) => ({ ...current, cpf: formatCpf(event.target.value) }))
                }
                className="h-11"
              />
            </Field>
          ) : form.isBrazilResident ? (
            <Field label="Passaporte">
              <Input
                required
                maxLength={64}
                placeholder="Número do passaporte"
                value={form.passport}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    passport: event.target.value.toUpperCase(),
                  }))
                }
                className="h-11"
              />
            </Field>
          ) : null}
          <div className="space-y-1.5 pt-0.5">
            <CompactSwitch
              checked={form.foreignWithoutCpf}
              label="Não sou brasileiro e não tenho CPF"
              onCheckedChange={(checked) =>
                setForm((current) => ({
                  ...current,
                  foreignWithoutCpf: checked,
                  isBrazilResident: true,
                  cpf: checked ? "" : current.cpf,
                  passport: "",
                  country: checked ? current.country : "Brasil",
                  state: checked ? current.state : optionalCep ? "" : "SP",
                }))
              }
            />
            {form.foreignWithoutCpf ? (
              <CompactSwitch
                checked={form.isBrazilResident}
                label="Sou residente no Brasil"
                tooltip="Se você é estrangeiro e reside no Brasil, informe seu passaporte. Se mora em outro país, desmarque a opção sobre residir no Brasil."
                onCheckedChange={(checked) =>
                  setForm((current) => ({
                    ...current,
                    isBrazilResident: checked,
                    passport: checked ? current.passport : "",
                    cep: checked ? current.cep : "",
                    state: checked ? current.state || (optionalCep ? "" : "SP") : "",
                    country:
                      !checked && current.country === "Brasil"
                        ? ""
                        : checked && !current.country
                          ? "Brasil"
                          : current.country,
                  }))
                }
              />
            ) : null}
          </div>
        </div>
        <Field label="Telefone">
          <Input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={!isBrazilCountry(form.country) ? 32 : 15}
            pattern={
              !isBrazilCountry(form.country)
                ? undefined
                : "\\(\\d{2}\\) \\d{4,5}-\\d{4}"
            }
            title="Digite o telefone com código de área"
            placeholder={
              !isBrazilCountry(form.country)
                ? "+33 1 23 45 67 89"
                : "(00) 00000-0000"
            }
            value={form.phone}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                phone:
                  !isBrazilCountry(current.country)
                    ? event.target.value
                    : formatPhone(event.target.value),
              }))
            }
            className="h-11"
          />
        </Field>
        <Button
          type="button"
          className="h-12 rounded-xl sm:col-span-2"
          onClick={handleContinue}
        >
          Continuar para o endereço
        </Button>
        </fieldset>
      ) : (
        <fieldset disabled={submitting} className="grid gap-4 sm:grid-cols-2">
        <Field label={optionalCep ? "CEP / Código postal (opcional)" : "CEP / Código Postal"}>
          <div className="relative">
            <Input
              required={!optionalCep && isBrazilCountry(form.country)}
              inputMode={!isBrazilCountry(form.country) ? "text" : "numeric"}
              autoComplete="postal-code"
              maxLength={!isBrazilCountry(form.country) ? 20 : 9}
              pattern={!isBrazilCountry(form.country) ? undefined : "\\d{5}-\\d{3}"}
              placeholder={!isBrazilCountry(form.country) ? "Código postal (opcional)" : "00000-000"}
              value={form.cep}
              onBlur={handleCepBlur}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  cep:
                    !isBrazilCountry(current.country)
                      ? event.target.value
                      : formatCep(event.target.value),
                }))
              }
              className="h-11 pr-10"
            />
            {cepLoading ? (
              <Loader2 className="absolute right-3 top-3 size-5 animate-spin text-primary" />
            ) : null}
          </div>
          {cepError ? <p className="text-xs text-destructive">{cepError}</p> : null}
        </Field>
        <Field label="Rua">
          <Input
            required
            autoComplete="address-line1"
            value={form.address}
            onChange={(event) =>
              setForm((current) => ({ ...current, address: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <Field label="Número">
          <Input
            required
            value={form.addressNumber}
            onChange={(event) =>
              setForm((current) => ({ ...current, addressNumber: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <Field label="Bairro">
          <Input
            required
            autoComplete="address-line2"
            value={form.province}
            onChange={(event) =>
              setForm((current) => ({ ...current, province: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <Field label="Cidade">
          <Input
            required
            autoComplete="address-level2"
            value={form.city}
            onChange={(event) =>
              setForm((current) => ({ ...current, city: event.target.value }))
            }
            className="h-11"
          />
        </Field>
        <Field label="Estado / região">
          {!isBrazilCountry(form.country) ? (
            <Input
              required
              autoComplete="address-level1"
              value={form.state}
              onChange={(event) =>
                setForm((current) => ({ ...current, state: event.target.value }))
              }
              className="h-11"
            />
          ) : (
            <select
              required
              autoComplete="address-level1"
              value={form.state}
              onChange={(event) =>
                setForm((current) => ({ ...current, state: event.target.value }))
              }
              className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="" disabled>Selecione</option>
              {stateOptions.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="País">
          <CountrySelect value={form.country}
            onChange={(country) => {
              setCountryError(false);
              setForm((current) => ({
                ...current, country, isBrazilResident: isBrazilCountry(country),
                state: optionalCep ? (country === current.country ? current.state : "") : isBrazilCountry(country) ? current.state : "",
                cep: optionalCep ? (country === current.country ? current.cep : "") : isBrazilCountry(country) ? current.cep : "",
              }));
            }} />
          {countryError ? <p className="text-xs text-destructive">Selecione o país do endereço.</p> : null}
        </Field>
        </fieldset>
      )}

      {stage === "address" ? (
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-xl sm:w-32"
            disabled={submitting}
            onClick={() => { setStage("identity"); onStageChange?.("identity"); }}
          >
            Voltar
          </Button>
          <Button
            type="submit"
            className="h-12 flex-1 rounded-xl"
            disabled={submitting || (!optionalCep && cepLoading)}
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {submitLabel}
          </Button>
        </div>
      ) : null}
    </form>
  );
}
