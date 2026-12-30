import { useEffect, useRef, useState } from "react";
import { PropertyLink } from "./PropertyLink";
import { propertyPath } from "@/lib/property-link";
import { ArrowUpRight, ChevronDown, ChevronUp, Heart, Send, X } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import type { Property } from "@/data/properties";
import { usePropertyFavorites } from "@/hooks/use-property-favorites";
import { normalizarLinkTourSocial } from "@/lib/tour-video-social";

type SocialTour = NonNullable<ReturnType<typeof normalizarLinkTourSocial>>;

export function PropertyTour({
  properties,
  code,
  onClose,
  onSelect,
}: {
  properties: Property[];
  code: string;
  onClose: () => void;
  onSelect: (property: Property) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const { favorites, toggle } = usePropertyFavorites();
  // Start at the chosen listing and keep every other tour available below it.
  const start = properties.findIndex((p) => p.code === code);
  const tours = [...properties.slice(start), ...properties.slice(0, start)];
  const [index, setIndex] = useState(0);
  const active = Math.min(index, tours.length - 1);
  const next = tours[active + 1];

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const original = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(settleTimer.current);
      el.close();
      document.body.style.overflow = original;
    };
  }, []);

  function settle() {
    window.clearTimeout(settleTimer.current);
    const list = feed.current;
    if (!list?.clientHeight) return;
    const position = list.scrollTop / list.clientHeight;
    const nearest = Math.max(0, Math.min(tours.length - 1, Math.round(position)));
    // Some touch browsers stop between snap points after a gesture inside an iframe.
    if (Math.abs(position - nearest) > 0.005) {
      move(nearest - active);
      return;
    }
    if (nearest === active) return;
    if (list.contains(document.activeElement)) list.focus({ preventScroll: true });
    setIndex(nearest);
  }

  function move(by: number) {
    const list = feed.current;
    if (!list || !tours[active + by]) return;
    window.clearTimeout(settleTimer.current);
    list.scrollTo({
      top: (active + by) * list.clientHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  function onKey(event: React.KeyboardEvent) {
    if (event.target instanceof HTMLVideoElement || event.target instanceof HTMLInputElement)
      return;
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      move(-1);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="property-tour"
      aria-label="Tours em vídeo"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKey}
    >
      <div className="tour-bar">
        <button className="tour-round" aria-label="Fechar tour" onClick={onClose}>
          <X />
        </button>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">{tours[active].name} · </span>
          Tour {active + 1} de {tours.length}
        </span>
        {tours.length > 1 && (
          <div className="tour-nav">
            <button
              className="tour-round"
              disabled={active === 0}
              aria-label="Tour anterior"
              onClick={() => move(-1)}
            >
              <ChevronUp />
            </button>
            <button
              className="tour-round"
              disabled={!next}
              aria-label="Próximo tour"
              onClick={() => move(1)}
            >
              <ChevronDown />
            </button>
          </div>
        )}
      </div>
      <div
        ref={feed}
        className="tour-feed"
        tabIndex={-1}
        onScrollEnd={settle}
        onScroll={() => {
          // Keep the current iframe mounted until the swipe has finished.
          window.clearTimeout(settleTimer.current);
          settleTimer.current = window.setTimeout(settle, 350);
        }}
      >
        {tours.map((p, i) => (
          <article key={p.code} className="tour-slide" aria-hidden={i !== active}>
            {Math.abs(i - active) <= 1 && p.images[0] && (
              <img className="tour-backdrop" src={p.images[0]} alt="" />
            )}
            {Math.abs(i - active) === 1 && p.images[0] && (
              <img className="tour-preview" src={p.images[0]} alt="" />
            )}
            {i === active && (
              <TourContent
                p={p}
                onSelect={onSelect}
                social={p.videoUrl ? normalizarLinkTourSocial(p.videoUrl) : null}
                saved={favorites.includes(p.code)}
                toggle={() => toggle(p.code)}
                next={next}
                onNext={() => move(1)}
              />
            )}
          </article>
        ))}
      </div>
    </dialog>
  );
}

function TourContent({
  p,
  onSelect,
  social,
  saved,
  toggle,
  next,
  onNext,
}: {
  next?: Property;
  onNext: () => void;
  p: Property;
  onSelect: (property: Property) => void;
  social: SocialTour | null;
  saved: boolean;
  toggle: () => void;
}) {
  const [error, setError] = useState(false);
  const [shareState, setShareState] = useState<"copied" | "link" | null>(null);
  const url = new URL(propertyPath(p.code), window.location.origin).href;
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
    <div className={social ? "tour-layout tour-layout-social" : "tour-layout"}>
      {social ? (
        <SocialTourPlayer key={social.url} social={social} name={p.name} />
      ) : (
        <div className="tour-film">
          <video
            src={p.videoUrl}
            poster={p.images[0]}
            autoPlay
            muted
            loop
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
      <div className="tour-panel">
        <div className="tour-info">
          <p>{[p.neighborhood, p.location].filter(Boolean).join(" · ")}</p>
          <h2>{p.name}</h2>
          <p>
            {p.area} m² · {p.suites} suítes · {p.parking} vagas
          </p>
          <div className="tour-offer">
            <strong>{p.priceLabel}</strong>
            <PropertyLink code={p.code} onPreview={() => onSelect(p)}>
              Ver imóvel →
            </PropertyLink>
          </div>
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
        {social && (
          <a className="tour-source" href={social.url} target="_blank" rel="noreferrer">
            Abrir no {social.plataforma} <ArrowUpRight size={15} />
          </a>
        )}
        {next && (
          <button className="tour-next" onClick={onNext}>
            {next.images[0] && <img src={next.images[0]} alt="" />}
            <span>
              <small>A seguir</small>
              {next.name}
            </span>
            <ChevronDown />
          </button>
        )}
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
    </div>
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
    </div>
  );
}

function InstagramTourEmbed({ url }: { url: string }) {
  const embed = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  const [frame, setFrame] = useState<{ height: number; top: number } | null>(null);
  const [showPost, setShowPost] = useState(false);

  useEffect(() => {
    const el = embed.current;
    const container = viewport.current;
    if (!el || !container || !window.ResizeObserver) return;
    // Only frame the known 4:5 Reel player. Other embed layouts must remain usable in full.
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (entry.target === container) {
          setAvailable(height);
          continue;
        }
        const mediaHeight = width * 1.25;
        const chrome = height - mediaHeight;
        setFrame(
          chrome >= 185 && chrome <= 220
            ? { height: Math.floor(mediaHeight) - 6, top: Math.round(chrome * 0.27) + 2 }
            : null,
        );
      }
    });
    observer.observe(el);
    observer.observe(container);
    return () => observer.disconnect();
  }, [url]);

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

  const focused = frame && !showPost;
  const scale = focused && available ? Math.min(1, available / frame.height) : 1;
  return (
    <div className="tour-instagram">
      <div
        ref={viewport}
        className={focused ? "tour-post-window tour-post-focused" : "tour-post-window"}
        style={focused ? { height: frame.height } : undefined}
      >
        <div
          ref={embed}
          className="tour-post"
          style={focused ? { transform: `scale(${scale}) translateY(-${frame.top}px)` } : undefined}
        >
          <blockquote
            className="instagram-media"
            data-instgrm-permalink={url}
            data-instgrm-version="14"
          />
        </div>
      </div>
      {frame && (
        <button className="tour-post-toggle" onClick={() => setShowPost(!showPost)}>
          {showPost ? "Focar no vídeo" : "Ver publicação completa"}
        </button>
      )}
    </div>
  );
}
