import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Heart, Send, X } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import type { Property } from "@/data/properties";
import { usePropertyFavorites } from "@/hooks/use-property-favorites";
import { normalizarLinkTourSocial } from "@/lib/tour-video-social";

type SocialTour = NonNullable<ReturnType<typeof normalizarLinkTourSocial>>;

export function PropertyTour({
  properties,
  code,
  onChange,
  onClose,
}: {
  properties: Property[];
  code: string;
  onChange: (code: string) => void;
  onClose: () => void;
}) {
  const mobile = useIsMobile();
  const inline = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const { favorites, toggle } = usePropertyFavorites();
  const index = properties.findIndex((p) => p.code === code);
  const p = properties[index];
  const social = p?.videoUrl ? normalizarLinkTourSocial(p.videoUrl) : null;
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!mobile) {
      inline.current?.focus({ preventScroll: true });
      inline.current?.scrollIntoView({ block: "center" });
      return () => trigger?.focus({ preventScroll: true });
    }
    const el = dialog.current;
    if (!el) return;
    const original = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = original;
    };
  }, [mobile]);
  function move(by: number) {
    const next = properties[index + by];
    if (next) onChange(next.code);
  }
  if (!p) return null;
  const content = (
    <div
      className={social ? "tour-layout tour-layout-social" : "tour-layout"}
      onTouchStart={(e) => {
        start.current = social ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.x,
          dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx) * 1.5) move(dy < 0 ? 1 : -1);
      }}
    >
      <TourContent
        key={p.code}
        p={p}
        social={social}
        saved={favorites.includes(p.code)}
        toggle={() => toggle(p.code)}
      />
      <button className="tour-close tour-round" aria-label="Fechar tour" onClick={onClose}>
        <X />
      </button>
      {properties.length > 1 && (
        <div className="tour-nav">
          <button
            className="tour-round"
            disabled={index <= 0}
            aria-label="Tour anterior"
            onClick={() => move(-1)}
          >
            <ChevronUp />
          </button>
          <button
            className="tour-round"
            disabled={index === properties.length - 1}
            aria-label="Próximo tour"
            onClick={() => move(1)}
          >
            <ChevronDown />
          </button>
        </div>
      )}
    </div>
  );
  function onKey(event: React.KeyboardEvent) {
    if (!social && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    }
    if (!mobile && event.key === "Escape") onClose();
  }
  if (!mobile)
    return (
      <div
        role="region"
        tabIndex={-1}
        ref={inline}
        className="inline-property-tour"
        aria-label={`Tour de ${p.name}`}
        onKeyDown={onKey}
      >
        {content}
      </div>
    );
  return (
    <dialog
      ref={dialog}
      className="property-tour"
      aria-label={`Tour de ${p.name}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKey}
    >
      {content}
    </dialog>
  );
}

function TourContent({
  p,
  social,
  saved,
  toggle,
}: {
  p: Property;
  social: SocialTour | null;
  saved: boolean;
  toggle: () => void;
}) {
  const [error, setError] = useState(false);
  const [shareState, setShareState] = useState<"copied" | "link" | null>(null);
  const url = new URL("/imoveis/" + encodeURIComponent(p.code), window.location.origin).href;
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: p.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setShareState("link");
    }
  }
  return (
    <>
      {social ? (
        <SocialTourPlayer key={social.url} social={social} name={p.name} />
      ) : (
        <div className="tour-film">
          <video
            src={p.videoUrl}
            poster={p.images[0]}
            autoPlay
            muted
            playsInline
            controls
            preload="metadata"
            aria-label={`Vídeo de ${p.name}`}
            onError={() => setError(true)}
          />
          {error && (
            <p role="status" className="tour-error">
              Não foi possível reproduzir este vídeo.
            </p>
          )}
        </div>
      )}
      <div className="tour-info">
        <p>{[p.neighborhood, p.location].filter(Boolean).join(" · ")}</p>
        <h2>{p.name}</h2>
        <p>
          {p.area} m² · {p.suites} suítes · {p.parking} vagas
        </p>
        <strong>{p.priceLabel}</strong>
        <Link to="/imoveis/$code" params={{ code: p.code }}>
          Ver imóvel →
        </Link>
      </div>
      <div className="tour-actions">
        <button aria-pressed={saved} onClick={toggle}>
          <Heart fill={saved ? "currentColor" : "none"} />
          {saved ? "Salvo" : "Favoritar"}
        </button>
        <a
          href={`https://wa.me/5547999837494?text=${encodeURIComponent("Olá! Tenho interesse no imóvel " + p.name + " (IM" + p.code + "). " + url)}`}
          target="_blank"
          rel="noreferrer"
        >
          <WhatsAppIcon />
          WhatsApp
        </a>
        <button onClick={share}>
          <Send />
          Compartilhar
        </button>
      </div>
      {shareState && (
        <div className="tour-feedback" role="status">
          {shareState === "copied" ? (
            "Link copiado"
          ) : (
            <label>
              Copie o link do imóvel
              <input readOnly value={url} onFocus={(e) => e.target.select()} />
            </label>
          )}
        </div>
      )}
    </>
  );
}

function SocialTourPlayer({ social, name }: { social: SocialTour; name: string }) {
  return (
    <div className="tour-film tour-film-social">
      {social.plataforma === "YouTube" ? (
        <iframe
          className="tour-youtube"
          src={`https://www.youtube-nocookie.com/embed/${social.videoId}?playsinline=1`}
          title={`Vídeo de ${name} no YouTube`}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <InstagramTourEmbed url={social.url} />
      )}
      <a href={social.url} target="_blank" rel="noreferrer">
        Abrir no {social.plataforma}
      </a>
    </div>
  );
}

function InstagramTourEmbed({ url }: { url: string }) {
  useEffect(() => {
    const instagram = window as Window & { instgrm?: { Embeds?: { process: () => void } } };
    const process = () => instagram.instgrm?.Embeds?.process();
    if (instagram.instgrm?.Embeds) {
      process();
      return;
    }

    const src = "https://www.instagram.com/embed.js";
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", process);
    if (!existing) {
      script.src = src;
      script.async = true;
      script.addEventListener("error", () => script.remove(), { once: true });
      document.head.appendChild(script);
    }
    return () => script.removeEventListener("load", process);
  }, []);

  return (
    <div className="tour-instagram">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={url}
        data-instgrm-version="14"
      />
    </div>
  );
}
