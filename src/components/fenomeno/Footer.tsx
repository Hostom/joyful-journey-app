import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { BackToTop } from "./BackToTop";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Footer() {
  return (
    <footer className="bg-forest-deep text-cream-foundation/60 border-t border-gold-champagne/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 grid md:grid-cols-2 lg:grid-cols-[2fr_1fr_auto] gap-12">
        <div className="md:col-span-2 lg:col-span-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <img src="/logo.svg" alt="Fenômeno Imóveis" className="h-8 w-auto" />
            <div className="hidden sm:block w-px h-6 bg-gold-champagne/20" />
            <p className="text-xs italic text-cream-foundation/50 max-w-sm leading-relaxed font-sans">
              "Assim brilhe a luz de vocês diante dos homens, para que vejam as suas boas obras e glorifiquem ao Pai de
              vocês, que está nos céus"{" "}
              <span className="text-gold-champagne/70 font-semibold not-italic ml-1"> Mateus 5:16</span>
            </p>
          </div>
          <p className="max-w-md text-sm leading-relaxed">
            Especialistas em imóveis de alto padrão e investimentos imobiliários em Balneário Camboriú. Compre com
            segurança e rentabilidade.
          </p>
          <p className="mt-3 text-sm font-semibold text-gold-champagne">Creci 3946J</p>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-gold-champagne mb-4">Navegação</div>
          <ul className="space-y-2 text-sm">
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
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-gold-champagne mb-4">Contato</div>
          <div className="text-sm space-y-2">
            <a
              href="https://wa.me/5547999837494"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp da Fenômeno Imóveis, +55 (47) 99983-7494"
              className="inline-flex items-center gap-2 min-h-11 hover:text-gold-champagne transition-colors"
            >
              <WhatsAppIcon className="size-5 text-gold-champagne" />
              +55 (47) 99983-7494
            </a>
            <p>
              <a
                href="mailto:adm.fenomenoimoveis@gmail.com"
                className="break-all hover:text-gold-champagne transition-colors"
              >
                adm.fenomenoimoveis@gmail.com
              </a>
            </p>
            <a
              href="https://www.instagram.com/fenomenoimoveis/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram da Fenômeno Imóveis"
              className="-ml-3 inline-flex size-11 items-center justify-center text-gold-champagne hover:text-cream-foundation transition-colors"
            >
              <Instagram className="size-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6 border-t border-gold-champagne/10 text-center text-[11px] uppercase tracking-[0.25em] text-cream-foundation/70">
        <BackToTop />
        © 2026 Fenômeno Imóveis · Todos os direitos reservados
      </div>
    </footer>
  );
}
