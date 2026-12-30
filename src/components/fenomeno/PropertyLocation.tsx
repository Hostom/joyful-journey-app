import { useState, useEffect } from "react";
import type { Property } from "@/data/properties";
import { PropertyMap, type NearbyPlace } from "@/components/fenomeno/PropertyMap";
import { supabase } from "@/integrations/supabase/client";
import {
  cacheGet,
  cacheSet,
  nearbyCacheKey,
  geocodeCacheKey,
  NEARBY_TTL_MS,
  GEOCODE_TTL_MS,
} from "@/lib/lookup-cache";
import {
  GraduationCap,
  ShoppingCart,
  HeartPulse,
  Dumbbell,
  Compass,
  MapPin,
  ArrowUpRight,
  Loader2,
} from "lucide-react";

const CATEGORY_OPTIONS = [
  { id: "escola", label: "Escolas", Icon: GraduationCap, iconColor: "text-blue-400" },
  { id: "mercado", label: "Mercados", Icon: ShoppingCart, iconColor: "text-emerald-400" },
  { id: "farmacia", label: "Farmácias", Icon: HeartPulse, iconColor: "text-red-400" },
  { id: "academia", label: "Academias", Icon: Dumbbell, iconColor: "text-purple-400" },
];

// Chama nosso proxy backend (evita CORS/rate-limit no browser)
async function fetchOverpassPlaces(lat: number, lng: number, categoryList: string[]) {
  try {
    const res = await fetch("/api/public/nearby-overpass", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: lat, longitude: lng, categories: categoryList }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.filter((p: NearbyPlace) => p && categoryList.includes(p.type));
  } catch {
    return [];
  }
}

// Deduplica requisições concorrentes idênticas dentro da mesma aba
const inflightNearby = new Map<string, Promise<NearbyPlace[]>>();
const inflightGeocode = new Map<string, Promise<{ lat: number; lng: number } | null>>();

function getCoordinates({ latitude: lat, longitude: lng }: Property) {
  if (!lat || !lng || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

export function PropertyLocation({
  property,
  compact = false,
}: {
  property: Property;
  compact?: boolean;
}) {
  const [selectedCategories, setSelectedCategories] = useState(() =>
    CATEGORY_OPTIONS.map((option) => option.id),
  );
  const [places, setPlaces] = useState<NearbyPlace[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [approximate, setApproximate] = useState<{ lat: number; lng: number } | null | undefined>();
  const coords = getCoordinates(property) ?? approximate;

  useEffect(() => {
    if (getCoordinates(property)) return;
    let cancelled = false;
    const queryStreet = [
      property.name,
      property.neighborhood,
      property.location,
      "Santa Catarina",
      "Brasil",
    ]
      .filter(Boolean)
      .join(", ");
    const queryNeigh = [property.neighborhood, property.location, "Santa Catarina", "Brasil"]
      .filter(Boolean)
      .join(", ");

    const inRange = (lat: number, lng: number) =>
      !isNaN(lat) && !isNaN(lng) && lat >= -27.2 && lat <= -26.88 && lng >= -48.67 && lng <= -48.55;

    const geocodeOnce = async (q: string): Promise<{ lat: number; lng: number } | null> => {
      const key = geocodeCacheKey(q);
      const cached = cacheGet<{ lat: number; lng: number } | null>(key);
      if (cached !== null) return cached;
      let promise = inflightGeocode.get(key);
      if (!promise) {
        promise = (async () => {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=br`,
            );
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0 && data[0].lat && data[0].lon) {
              const lat = parseFloat(data[0].lat);
              const lng = parseFloat(data[0].lon);
              if (inRange(lat, lng)) {
                const value = { lat, lng };
                cacheSet(key, value, GEOCODE_TTL_MS);
                return value;
              }
            }
          } catch (err) {
            console.warn("Geocoding Nominatim:", err);
          }
          return null;
        })().finally(() => inflightGeocode.delete(key));
        inflightGeocode.set(key, promise);
      }
      return promise;
    };

    (async () => {
      const found = (await geocodeOnce(queryStreet)) ?? (await geocodeOnce(queryNeigh));
      if (!cancelled) setApproximate(found);
    })();

    return () => {
      cancelled = true;
    };
  }, [property]);

  if (!coords && compact) return null;
  const location = [property.neighborhood, property.location].filter(Boolean).join(" · ");
  const query = coords ? `${coords.lat},${coords.lng}` : location || property.name;
  const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  const lat = coords?.lat ?? 0;
  const lng = coords?.lng ?? 0;

  const fetchNearbyPlaces = async () => {
    if (selectedCategories.length === 0 || !coords) return;
    const key = nearbyCacheKey(lat, lng, selectedCategories);

    const cached = cacheGet<NearbyPlace[]>(key);
    if (cached && cached.length > 0) {
      setPlaces(cached);
      return;
    }

    setLoading(true);
    try {
      let promise = inflightNearby.get(key);
      if (!promise) {
        promise = (async (): Promise<NearbyPlace[]> => {
          const { data, error } = await supabase.functions.invoke("nearby-places", {
            body: { latitude: lat, longitude: lng, categories: selectedCategories },
          });
          if (!error && Array.isArray(data) && data.length > 0) return data;
          return await fetchOverpassPlaces(lat, lng, selectedCategories);
        })().finally(() => inflightNearby.delete(key));
        inflightNearby.set(key, promise);
      }
      const result = await promise;
      // Só guarda resultados reais — resultado vazio pode ser falha temporária
      if (Array.isArray(result) && result.length > 0) {
        cacheSet(key, result, NEARBY_TTL_MS);
      }
      setPlaces(result);
    } catch {
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCategory = (id: string) => {
    setPlaces(null);
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  return (
    <section
      id={compact ? undefined : "localizacao"}
      className={
        compact
          ? "mt-6 pt-5 border-t border-cream-foundation/10"
          : "scroll-mt-32 border-t border-forest-deep/15 pt-9 lg:pt-12"
      }
    >
      {compact ? (
        <h3 className="font-display text-lg text-gold-champagne mb-4">Localização e comodidades</h3>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-3xl md:text-4xl">Localização</h2>
            <p className="mt-2 text-forest-mid/85">
              {location}
              {approximate && " · Localização aproximada"}
            </p>
          </div>
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 min-h-11 font-semibold text-sm hover:underline underline-offset-4"
          >
            Abrir no Google Maps <ArrowUpRight size={17} />
          </a>
        </div>
      )}
      {coords ? (
        <div className={compact ? "space-y-4" : "grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] items-start gap-5"}>
          <PropertyMap
            latitude={lat}
            longitude={lng}
            propertyName={property.name}
            nearbyPlaces={places ?? undefined}
            height={compact ? "220px" : "350px"}
          />
          <div
            className={
              compact
                ? "bg-forest-deep/40 border border-gold-champagne/15 p-4 rounded-xl"
                : "min-w-0 bg-forest-deep text-cream-foundation p-4 sm:p-6 lg:p-7 rounded-lg lg:min-h-[350px]"
            }
          >
            <h3
              className={
                compact
                  ? "text-xs uppercase tracking-widest text-gold-champagne font-bold"
                  : "text-2xl font-display text-cream-foundation"
              }
            >
              Serviços próximos
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2 mb-4">
              {CATEGORY_OPTIONS.map(({ id, Icon, label }) => {
                const selected = selectedCategories.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    disabled={loading}
                    onClick={() => handleToggleCategory(id)}
                    className={`flex items-center gap-2 px-2 border rounded-md font-semibold cursor-pointer ${compact ? "min-h-9 text-xs" : "min-h-11 text-sm sm:px-4"} ${selected ? "bg-gold-champagne border-gold-champagne text-forest-deep" : "border-gold-champagne/45 hover:bg-white/10"}`}
                  >
                    <Icon size={16} className="shrink-0" /> {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={fetchNearbyPlaces}
              disabled={loading || !selectedCategories.length}
              className="w-full border border-gold-champagne text-gold-champagne hover:text-forest-deep hover:bg-gold-champagne font-semibold text-sm py-3 rounded-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <Compass size={17} />}
              {loading ? "Buscando…" : "Buscar nas proximidades"}
            </button>
            <div className="mt-4 text-sm" aria-live="polite">
              {places?.length ? (
                <ul className="max-h-40 overflow-y-auto pr-2">
                  {places.map((place, i) => {
                    const opt = CATEGORY_OPTIONS.find((o) => o.id === place.type);
                    const Icon = opt?.Icon ?? MapPin;
                    return (
                      <li key={i} className="flex items-center gap-2 py-2 border-b border-white/15">
                        <Icon
                          size={16}
                          className={`shrink-0 ${opt?.iconColor}`}
                          aria-label={opt?.label}
                        />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{place.name}</span>
                        <span className="ml-auto shrink-0 text-gold-champagne tabular-nums">
                          {place.distance >= 1000
                            ? (place.distance / 1000).toLocaleString("pt-BR", {
                                maximumFractionDigits: 1,
                              }) + " km"
                            : place.distance + " m"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-cream-foundation/85">
                  {loading
                    ? "Consultando a região…"
                    : places
                      ? "Sem resultados no momento. Tente outra categoria ou busque novamente."
                      : "Selecione as categorias para consultar as distâncias até o imóvel."}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p role="status">
          {coords === undefined
            ? "Localizando o imóvel…"
            : "Mapa indisponível. Consulte a região no Google Maps."}
        </p>
      )}
    </section>
  );
}
