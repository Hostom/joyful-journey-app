import { Link, useLocation } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Heart, MapPin, Play } from "lucide-react";
import type { Property } from "@/data/properties";
import { usePropertyFavorites } from "@/hooks/use-property-favorites";
import { normalizeText } from "@/lib/property-search";
import { PropertyTour } from "./PropertyTour";
import { LocalTourPreview } from "./LocalTourPreview";

const PropertyDetailModal = lazy(() =>
  import("./PropertyDetailModal").then((module) => ({ default: module.PropertyDetailModal })),
);

// Keep the expanded feed when browser Back restores this history entry.
let lastFeed: { entry?: string; filter: string; limit: number } | undefined;

export function HomeInventory({ properties }: { properties: Property[] }) {
  const entry = useLocation({ select: (location) => location.state.__TSR_key });
  const previous = entry && entry === lastFeed?.entry ? lastFeed : undefined;
  const [filter, setFilter] = useState(previous?.filter ?? "Todos");
  const [limit, setLimit] = useState(previous?.limit ?? 12);
  useEffect(() => {
    lastFeed = { entry, filter, limit };
  }, [entry, filter, limit]);
  const [tour, setTour] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const cardButton = useRef<HTMLButtonElement>(null);
  const { favorites, toggle } = usePropertyFavorites();
  const ordered = [
    ...properties.filter((p) => p.featured),
    ...properties.filter((p) => !p.featured),
  ];
  const tours = ordered.filter((p) => p.videoUrl);
  const regions = ["Frente mar", "Praia Brava", "Barra Sul", "Centro", "Barra Norte"];
  const inRegion = (p: Property, region: string) =>
    normalizeText([p.neighborhood, ...p.features].join(" ")).includes(normalizeText(region));
  const visible = ordered.filter(
    (p) =>
      filter === "Todos" ||
      (filter === "Favoritos" ? favorites.includes(p.code) : inRegion(p, filter)),
  );
  return (
    <section id="properties" className="home-inventory">
      <div className="inventory-heading">
        <h2>Imóveis em destaque</h2>
        <Link to="/imoveis">Ver catálogo completo →</Link>
      </div>
      <div className="inventory-filters">
        <a className="inventory-videos" href="#videos"><Play size={14} aria-hidden="true" /> Vídeos</a>
        {["Todos", ...regions.filter((r) => ordered.some((p) => inRegion(p, r))), "Favoritos"].map(
          (label) => (
            <button
              key={label}
              aria-pressed={filter === label}
              onClick={() => {
                setFilter(label);
                setLimit(12);
              }}
            >
              {label}
            </button>
          ),
        )}
      </div>
      {tour && tours.some((p) => p.code === tour) && (
        <PropertyTour
          properties={tours}
          code={tour}
          onChange={setTour}
          onClose={() => setTour(null)}
        />
      )}
      <div className="inventory-grid">
        {visible.slice(0, limit).map((p) => (
          <article key={p.code} className="inventory-card">
            <div className="inventory-photo">
              {p.images[0] ? (
                <img src={p.images[0]} loading="lazy" decoding="async" alt={p.name} />
              ) : (
                <span>Sem fotos</span>
              )}
              <button
                className="inventory-heart"
                aria-label={`Favoritar ${p.name}`}
                aria-pressed={favorites.includes(p.code)}
                onClick={() => toggle(p.code)}
              >
                <Heart size={19} fill={favorites.includes(p.code) ? "currentColor" : "none"} />
              </button>
              {p.videoUrl && (
                <button className="inventory-play" onClick={() => setTour(p.code)}>
                  <Play size={15} fill="currentColor" /> Assistir ao tour
                </button>
              )}
            </div>
            <div className="inventory-body">
              <p>
                <MapPin size={14} />
                {[p.neighborhood, p.location].filter(Boolean).join(" · ")}
              </p>
              <h3>{p.name}</h3>
              <p>
                {p.area} m² · {p.suites} suítes · {p.parking} vagas
              </p>
              <div>
                <strong>{p.priceLabel}</strong>
                <button
                  type="button"
                  className="inventory-open"
                  aria-label={`Ver imóvel: ${p.name}`}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    cardButton.current = event.currentTarget;
                    setSelectedProperty(p);
                  }}
                >
                  Ver imóvel →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {selectedProperty && (
        <Suspense fallback={<div className="fixed inset-0 z-50 grid place-items-center bg-forest-deep/80 text-white" role="status">Carregando imóvel…</div>}>
          <PropertyDetailModal
            isOpen
            property={selectedProperty}
            returnFocusTo={cardButton.current}
            onClose={() => setSelectedProperty(null)}
          />
        </Suspense>
      )}
      {!visible.length && (
        <p className="p-6 text-center">
          {filter === "Favoritos"
            ? "Os imóveis que você salvar no coração aparecerão aqui."
            : "Nenhum imóvel disponível nesta seleção."}
        </p>
      )}
      {limit < visible.length && (
        <button className="inventory-more" onClick={() => setLimit((n) => n + 12)}>
          Mostrar mais imóveis
        </button>
      )}
        <section className="home-tours" id="videos" aria-labelledby="home-videos-title">
          <h2 id="home-videos-title">Visite em vídeo</h2>
          {tours.length ? <div className="home-tour-grid">
            {tours.slice(0, 4).map((p) => (
              <button key={p.code} onClick={() => setTour(p.code)}>
                {p.images[0] && <img src={p.images[0]} alt="" loading="lazy" />}
                <span>
                  <Play size={16} fill="currentColor" />
                  {p.name}
                </span>
              </button>
            ))}
          </div> : <p className="home-tours-empty">Ainda não há tours publicados para os imóveis do catálogo.</p>}
          {!tours.length && <LocalTourPreview properties={ordered} />}
        </section>
    </section>
  );
}
