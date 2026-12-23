// Only loaded by the isolated preview build. Never forward requests or persist data.
const languages = [
  { id: 1, name: "Inglês", image: "/flags/gb.svg" },
  { id: 2, name: "Francês", image: "/flags/fr.svg" },
];

function offer(language: typeof languages[number]) {
  const course = {
    id: language.id, name: language.name, language: { ...language, lang_icon: language.image },
    description: "Aulas ao vivo e gravadas", levels: [{ id: 1, level: "A1" }],
  };
  return {
    id: language.id, name: language.name + " iniciante", price: "2364.00",
    access_duration_days: 365, monthly_contract_cycles: 12,
    student_classes: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({
      id: i + 1, course, teacher_full_name: "Equipe de demonstração", days_of_week: [day], time: ["09", "15", "19"][i % 3] + ":00:00",
      start_date: "01/02/2027", finish_date: "31/01/2028", is_active: true, is_generic: false,
    })),
    billing_options: [
      ["UPFRONT_CREDIT_CARD", "one_time", "credit_card", "2364.00"],
      ["UPFRONT_PIX", "one_time", "pix", "2245.80"],
      ["MONTHLY_CARD", "recurring", "credit_card", "197.00"],
      ["MONTHLY_PIX", "recurring", "pix", "197.00"],
    ].map(([code, type, billing_method, price], index) => ({
      id: index + 1, code, type, billing_method, price, is_active: true,
      allowed_installments: index ? [1] : [1, 12], cycle: index < 2 ? "none" : "monthly",
    })),
  };
}

function list(results: unknown[]) {
  return Response.json({ results, next: null, previous: null, count: results.length });
}

export function previewResponse(request: Request, path: string, loginPath: string) {
  if (path === "/analytics/events/") return new Response(null, { status: 204 });
  if (path === "/hotsite/languages/") return list(languages);
  if (path === "/hotsite/offers/") {
    const id = Number(new URL(request.url).searchParams.get("language"));
    return list(languages.filter(language => !id || language.id === id).map(offer));
  }
  const match = languages.find(language => path === "/hotsite/offers/" + language.id + "/");
  if (match) return Response.json(offer(match));
  if (path === loginPath || path === "/hotsite/users/" || path === "/hotsite/users/me/") {
    return Response.json({ id: 1, first_name: "Teste", country: "Brasil", is_brazil_resident: true });
  }
  if (path === "/hotsite/orders/" && request.method === "POST") {
    return Response.json({ order_id: 1, payment_status: "pending" });
  }
  if (path.endsWith("/payment-status/")) return Response.json({ payment_status: "pending" });
  if (path.endsWith("/payments/config/")) return Response.json({ gateway: "demo" });
  return Response.json({ detail: "Recurso indisponível na demonstração." }, { status: 404 });
}
