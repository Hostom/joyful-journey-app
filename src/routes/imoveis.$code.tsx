import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { propertiesQueryOptions } from "@/lib/properties.functions";
import type { Property } from "@/data/properties";
import { PropertyGallery } from "@/components/fenomeno/PropertyGallery";
import { InquiryCTA } from "@/components/fenomeno/InquiryCTA";
import { PropertyCard } from "@/components/fenomeno/PropertyCard";
import { PropertyReference } from "@/components/fenomeno/PropertyReference";
import { propertyPath } from "@/lib/property-link";
import { Navbar } from "@/components/fenomeno/Navbar";
import { Footer } from "@/components/fenomeno/Footer";
import { Check, ArrowLeft, MapPin, Heart, Ruler, Bed, Bath, Car } from "lucide-react";
import { PropertyLocation } from "@/components/fenomeno/PropertyLocation";
import { WhatsAppIcon } from "@/components/fenomeno/WhatsAppIcon";
import { usePropertyFavorites } from "@/hooks/use-property-favorites";

export const Route = createFileRoute("/imoveis/$code")({
  loader: async ({ params, context }) => {
    const props = await context.queryClient.ensureQueryData(propertiesQueryOptions);
    const property = props.find((p) => p.code === params.code);
    if (!property) throw notFound();
    return { property };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.property;
    if (!p) return { meta: [{ title: "Imóvel | Fenômeno Imóveis" }] };
    const canonicalUrl = `https://fenomenoimoveis.lovable.app${propertyPath(p.code)}`;
    const description = `${p.name} em ${p.neighborhood}, ${p.location}. ${p.area} m², ${p.suites} suítes. ${p.priceLabel}.`;
    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      image: p.images,
      description,
      brand: {
        "@type": "Brand",
        name: "Fenômeno Imóveis",
      },
      offers:
        p.price && p.price > 0
          ? {
              "@type": "Offer",
              priceCurrency: "BRL",
              price: String(p.price),
              availability: "https://schema.org/InStock",
              url: canonicalUrl,
            }
          : undefined,
    };
    return {
      meta: [
        { title: `${p.name} | Fenômeno Imóveis` },
        { name: "description", content: description },
        { name: "twitter:title", content: `${p.name} | Fenômeno Imóveis` },
        { name: "twitter:description", content: description },
        { property: "og:title", content: `${p.name} | Fenômeno Imóveis` },
        {
          property: "og:description",
          content: `${p.type} em ${p.location} — ${p.area} m², ${p.priceLabel}.`,
        },
        { property: "og:image", content: p.images[0] },
        { property: "og:url", content: canonicalUrl },
        { property: "og:site_name", content: "Fenômeno Imóveis" },
        { property: "og:type", content: "product" },
        { name: "twitter:image", content: p.images[0] },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(productSchema),
        },
      ],
    };
  },
  errorComponent: ErrorPage,
  notFoundComponent: NotFoundPage,
  component: PropertyDetail,
});

function PropertyDetail() {
  const { property } = Route.useLoaderData();
  const { data: PROPERTIES } = useSuspenseQuery(propertiesQueryOptions);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "auto" });
  }, [property.code]);

  const { favorites, toggle } = usePropertyFavorites();
  const saved = favorites.includes(property.code);
  const location = [property.neighborhood, property.location].filter(Boolean).join(" · ");
  const related = PROPERTIES.filter(
    (p) =>
      p.code !== property.code && (p.type === property.type || p.location === property.location),
  ).slice(0, 3);

  return (
    <div className="property-page text-forest-deep">
      <Navbar />

      <main>
        <div className="pt-[4.5rem] lg:pt-24 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-2 min-h-14 lg:min-h-16 mb-1 lg:mb-3">
            <Link
              to="/imoveis"
              className="inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-forest-mid hover:underline underline-offset-4"
            >
              <ArrowLeft size={17} />
              <span className="hidden sm:inline">Todos os imóveis</span>
              <span className="sm:hidden">Imóveis</span>
            </Link>
            <div className="flex items-center gap-3 sm:gap-6">
              <button
                type="button"
                aria-pressed={saved}
                onClick={() => toggle(property.code)}
                className="flex items-center gap-1.5 min-h-11 font-semibold text-sm cursor-pointer hover:underline underline-offset-4"
              >
                <Heart size={17} fill={saved ? "currentColor" : "none"} />
                {saved ? "Salvo" : "Salvar"}
              </button>
              <PropertyReference key={property.code} code={property.code} showCode={false} />
            </div>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1.48fr)_minmax(0,1fr)] gap-6 lg:gap-12 xl:gap-16 items-start">
            <div className="min-w-0">
              <PropertyGallery key={property.code} images={property.images} alt={property.name} />
            </div>
            <aside className="min-w-0 lg:pt-1">
              <div className="flex items-center gap-3 justify-between mb-3 text-xs">
                <p className="uppercase tracking-[0.16em] text-gold-deep font-bold">
                  {property.type} · {property.purpose === "aluguel" ? "Aluguel" : "Venda"}
                </p>
                <span className="font-mono text-forest-mid/80 tracking-wider">
                  IM{property.code}
                </span>
              </div>
              <h1 className="font-display text-[2rem] sm:text-4xl xl:text-[2.75rem] leading-[1.14] tracking-tight text-balance [overflow-wrap:anywhere]">
                {property.name}
              </h1>
              <a
                href="#localizacao"
                className="flex items-center gap-2 min-h-11 mt-1 text-sm sm:text-base text-forest-mid/90 group"
              >
                <MapPin size={17} className="shrink-0 text-gold-burnished" />
                <span>{location}</span>
                <span className="ml-auto shrink-0 text-sm underline underline-offset-4 decoration-gold-classic group-hover:decoration-forest-deep">
                  Ver mapa
                </span>
              </a>
              <div className="grid grid-cols-2 gap-y-2 lg:gap-y-4 gap-x-4 py-3 my-3 lg:my-6 lg:py-6 border-y border-gold-classic/35">
                <Spec iconType="area" label="Área" value={`${property.area} m²`} />
                <Spec iconType="bedrooms" label="Dormitórios" value={String(property.bedrooms)} />
                <Spec iconType="suites" label="Suítes" value={String(property.suites)} />
                <Spec iconType="parking" label="Vagas" value={String(property.parking)} />
              </div>
              <p className="font-display text-3xl xl:text-4xl tracking-tight text-forest-deep">
                {property.priceLabel}
              </p>
              <a
                href={`https://wa.me/5547999837494?text=${encodeURIComponent(
                  `Olá! Tenho interesse no imóvel "${property.name}" (IM${property.code}).`,
                )}`}
                className="mt-5 w-full inline-flex items-center justify-center gap-3 bg-forest-deep border border-gold-classic text-gold-champagne px-5 py-4 rounded-lg text-base font-semibold hover:text-forest-deep hover:bg-gold-champagne transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Falar pelo WhatsApp
              </a>
            </aside>
          </div>

          {(property.description || property.features.length > 0) && (
            <section className="mt-12 lg:mt-20 border-t border-forest-deep/15 pt-9 lg:pt-12 grid md:grid-cols-2 gap-9 lg:gap-16">
              {property.description && (
                <div>
                  <h2 className="font-display text-3xl md:text-4xl mb-6">Sobre o imóvel</h2>
                  <p className="text-forest-mid/90 leading-relaxed whitespace-pre-line md:text-lg">
                    {property.description}
                  </p>
                </div>
              )}
              {property.features.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl md:text-4xl mb-6">Características</h2>
                  <ul className="grid sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 gap-x-6 gap-y-4">
                    {property.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check size={17} className="text-gold-burnished mt-1 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
          <div className="mt-12 lg:mt-20 pb-16 lg:pb-24">
            <PropertyLocation key={property.code} property={property} />
          </div>
        </div>
        <InquiryCTA property={property} />
      </main>

      {related.length > 0 && (
        <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <h2 className="font-display text-3xl md:text-4xl">
              Outros <em className="italic text-gold-deep">imóveis</em>
            </h2>
            <Link
              to="/imoveis"
              className="text-xs uppercase tracking-[0.25em] hover:text-gold-classic"
            >
              Ver portfólio →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {related.map((p) => (
              <PropertyCard key={p.code} property={p} />
            ))}
          </div>
        </section>
      )}
      <Footer />
    </div>
  );
}

function Spec({
  iconType,
  label,
  value,
}: {
  iconType: "area" | "bedrooms" | "suites" | "parking";
  label: string;
  value: string;
}) {
  const IconComponent =
    iconType === "area"
      ? Ruler
      : iconType === "bedrooms"
        ? Bed
        : iconType === "suites"
          ? Bath
          : Car;

  return (
    <div className="flex items-center gap-3">
      <IconComponent className="w-5 h-5 text-gold-burnished shrink-0" />
      <div>
        <div className="text-[11px] uppercase tracking-[0.09em] text-forest-mid/85">{label}</div>
        <div className="text-lg font-semibold">{value}</div>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="bg-cream-foundation text-forest-deep min-h-screen flex flex-col items-center justify-center p-12 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-gold-classic mb-6">404</p>
      <h1 className="font-display text-5xl mb-4">Imóvel não encontrado.</h1>
      <p className="text-forest-mid/70 mb-8">Este endereço pode ter sido removido do portfólio.</p>
      <Link
        to="/imoveis"
        className="inline-flex items-center gap-2 border border-forest-deep/40 px-6 py-3 text-xs uppercase tracking-[0.25em] hover:bg-forest-deep hover:text-cream-foundation"
      >
        Ver portfólio
      </Link>
    </div>
  );
}

function ErrorPage({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <div className="bg-cream-foundation text-forest-deep min-h-screen flex flex-col items-center justify-center p-12 text-center">
      <h1 className="font-display text-4xl mb-4">Algo deu errado.</h1>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="inline-flex items-center gap-2 border border-forest-deep/40 px-6 py-3 text-xs uppercase tracking-[0.25em] hover:bg-forest-deep hover:text-cream-foundation"
      >
        Tentar novamente
      </button>
    </div>
  );
}
