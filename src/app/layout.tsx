import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/noto-sans";
import "@fontsource/fira-sans/500.css";
import "@fontsource/fira-sans/600.css";
import "@fontsource/fira-sans/700.css";
import "@fontsource/fira-sans/800.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import { AnalyticsProvider } from "@/shared/analytics/analytics-provider";
import { MarketingConsent } from "@/shared/analytics/marketing-consent";

export const metadata: Metadata = {
  title: "Veli | Escola de Idiomas Online",
  description:
    "Plataforma institucional da Veli com cursos online, metodologia, suporte e início de matrícula.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className="h-full scroll-smooth antialiased"
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-background text-foreground"
      >
        <AnalyticsProvider>{children}</AnalyticsProvider>
        <MarketingConsent />
      </body>
    </html>
  );
}
