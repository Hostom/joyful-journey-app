import { Link } from "@tanstack/react-router";
import { Instagram, Mail } from "lucide-react";
import { BackToTop } from "./BackToTop";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Footer() {
  return (
    <footer className="bg-forest-deep text-cream-foundation/60 border-t border-gold-champagne/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16 grid md:grid-cols-[1fr_auto] lg:grid-cols-[2fr_1fr_19rem] gap-8 lg:gap-12">
        <div className="md:col-span-2 lg:col-span-1">
          <div className="flex flex-col items-start sm:flex-row sm:items-center gap-4 mb-6">
            <img src="/logo.svg" alt="Fenômeno Imóveis" className="h-8 w-auto" />
            <div className="hidden sm:block w-px h-6 bg-gold-champagne/20" />
            <p className="text-xs italic text-cream-foundation/50 max-w-sm leading-relaxed font-sans">
              "Assim brilhe a luz de vocês diante dos homens, para que vejam as suas boas obras e
              glorifiquem ao Pai de vocês, que está nos céus"{" "}
              <span className="text-gold-champagne/70 font-semibold not-italic ml-1">
                {" "}
                Mateus 5:16
              </span>
            </p>
          </div>
          <p className="max-w-md text-sm leading-relaxed">
            Especialistas em imóveis de alto padrão e investimentos imobiliários em Balneário
            Camboriú. Compre com segurança e rentabilidade.
          </p>
          <p className="mt-3 text-sm font-semibold text-gold-champagne">Creci 3946J</p>
        </div>
        <nav aria-label="Navegação do rodapé" className="order-last md:order-none">
          <h2 className="flex items-center h-11 text-[11px] uppercase tracking-[0.25em] text-gold-champagne mb-2">
            Navegação
          </h2>
          <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-6 md:gap-y-2 text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 md:[&_a]:min-h-0">
            <li>
              <Link to="/" className="hover:text-gold-champagne transition-colors">
                Início
              </Link>
            </li>
            <li>
              <Link to="/imoveis" className="hover:text-gold-champagne transition-colors">
                Imóveis
              </Link>
            </li>
            <li>
              <a href="/#about" className="hover:text-gold-champagne transition-colors">
                Sobre
              </a>
            </li>
            <li>
              <a href="/#services" className="hover:text-gold-champagne transition-colors">
                Serviços
              </a>
            </li>
            <li>
              <a href="/#contact" className="hover:text-gold-champagne transition-colors">
                Contato
              </a>
            </li>
          </ul>
        </nav>
        <section aria-labelledby="footer-contact" className="min-w-0">
          <div className="flex items-center gap-4 mb-3">
            <h2
              id="footer-contact"
              className="text-[11px] uppercase tracking-[0.25em] text-gold-champagne"
            >
              Contato
            </h2>
            <span className="h-px flex-1 bg-gold-champagne/20" />
            <a
              href="https://www.instagram.com/fenomenoimoveis/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram da Fenômeno Imóveis"
              className="inline-flex size-11 items-center justify-center rounded-md border border-gold-champagne/30 text-gold-champagne hover:bg-gold-champagne hover:text-forest-deep transition-colors focus-visible:outline-gold-champagne focus-visible:outline-offset-4"
            >
              <Instagram className="size-5" aria-hidden="true" />
            </a>
          </div>
          <address className="grid gap-4 not-italic text-cream-foundation/90">
            <a
              href="https://wa.me/5547999837494"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 min-h-11 hover:text-gold-champagne transition-colors focus-visible:outline-gold-champagne focus-visible:outline-offset-4"
            >
              <WhatsAppIcon className="size-5 shrink-0 text-gold-champagne" />
              <span>
                <span className="block text-xs text-cream-foundation/65 mb-1">WhatsApp</span>
                <span className="text-base font-medium">+55 (47) 99983-7494</span>
              </span>
            </a>
            <a
              href="mailto:adm.fenomenoimoveis@gmail.com"
              className="flex items-center gap-3.5 min-h-11 hover:text-gold-champagne transition-colors focus-visible:outline-gold-champagne focus-visible:outline-offset-4"
            >
              <Mail
                className="size-5 shrink-0 text-gold-champagne"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-xs text-cream-foundation/65 mb-1">E-mail</span>
                <span className="text-sm [overflow-wrap:anywhere]">
                  adm.fenomenoimoveis@gmail.com
                </span>
              </span>
            </a>
          </address>
        </section>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6 border-t border-gold-champagne/10 text-center text-[11px] uppercase tracking-[0.25em] text-cream-foundation/70">
        <BackToTop />© 2026 Fenômeno Imóveis · Todos os direitos reservados
      </div>
    </footer>
  );
}
