export function validCpf(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  return [9, 10].every(end => {
    const sum = [...digits.slice(0, end)].reduce((n, digit, i) => n + Number(digit) * (end + 1 - i), 0);
    return ((sum * 10) % 11) % 10 === Number(digits[end]);
  });
}

export function cpfError(error: unknown) {
  const details = (error as { details?: { cpf?: unknown } } | null)?.details;
  return Boolean(details?.cpf);
}

export function focusCpf(id: string) {
  requestAnimationFrame(() => {
    const input = document.getElementById(id);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
  });
}
