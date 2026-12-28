import Link from "next/link";
import { siteConfig } from "@/shared/config/site";
import { BrandLogo } from "@/shared/ui/brand-logo";

export function HomeFooter() {
  return (
    <footer className="v-footer">
      <div className="v-container">
        <div className="v-footer-top">
          <div>
            <BrandLogo />
            <p>Speak beyond borders.</p>
          </div>
          <nav aria-label="Links do rodapé">
            <Link href="/teste-de-nivel">Teste de nível</Link>
            <a
              href="https://www.instagram.com/cest.veli/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram ↗
            </a>
          </nav>
          <div className="v-footer-contact">
            <a href="mailto:contato@escolaveli.com">contato@escolaveli.com</a>
            <a href={siteConfig.contact.phoneHref}>{siteConfig.contact.phone}</a>
            <a href={siteConfig.contact.whatsappHref} target="_blank" rel="noopener noreferrer">
              WhatsApp ↗
            </a>
          </div>
        </div>
        <div className="v-footer-bottom">
          <span>© 2026 Veli Idiomas.</span>
          <span>CNPJ: 65.261.198/0001-02</span>
          <span>Feito para aproximar.</span>
        </div>
      </div>
    </footer>
  );
}
