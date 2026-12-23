import type { Property } from "@/data/properties";

export const amenities = ["Frente mar", "Quadra mar", "Aceita pet", "Mobiliado"] as const;
export const statuses = ["Pronto para morar", "Em construção", "Lançamento"] as const;
export type PropertySearch = {
  purpose?: "venda" | "aluguel";
  location?: string;
  type?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  suites?: number;
  parking?: number;
  condominio?: string;
  description?: string;
  features?: string[];
};

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-–]/g, " ")
    .trim();
}

export function validatePropertySearch(raw: Record<string, unknown>): PropertySearch {
  const search: PropertySearch = {};
  if (raw.purpose === "venda" || raw.purpose === "aluguel") search.purpose = raw.purpose;
  for (const key of ["location", "type", "status", "condominio", "description"] as const) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) search[key] = value.trim();
  }
  for (const key of ["bedrooms", "suites", "parking", "minPrice", "maxPrice"] as const) {
    const value = Number(raw[key]);
    if (Number.isFinite(value) && value > 0) search[key] = value;
  }
  if (Array.isArray(raw.features)) {
    const valid = amenities.filter((option) => (raw.features as unknown[]).includes(option));
    if (valid.length) search.features = valid;
  }
  return search;
}

function matchesDescription(query: string, text: string, p: Property) {
  let words = normalizeText(query);
  for (const [noun, count] of [
    ["quartos?", p.bedrooms],
    ["suites?", p.suites],
    ["vagas?", p.parking],
  ] as const) {
    const pattern = new RegExp("(\\d+)\\s*\\+?\\s*" + noun + "\\b");
    const match = words.match(pattern);
    if (match && count < Number(match[1])) return false;
    words = words.replace(pattern, "");
  }
  const stopWords = new Set([
    "eu",
    "quero",
    "procuro",
    "busco",
    "um",
    "uma",
    "o",
    "a",
    "de",
    "do",
    "da",
    "em",
    "na",
    "no",
    "com",
    "e",
    "imovel",
    "para",
  ]);
  return words
    .split(/\W+/)
    .filter((word) => word && !stopWords.has(word))
    .every((word) => text.includes(word));
}

export function matchesProperty(p: Property, search: PropertySearch) {
  const text = normalizeText(
    [p.name, p.type, p.location, p.neighborhood, p.description, p.status, ...p.features].join(" "),
  );
  if (search.purpose && (p.purpose ?? "venda") !== search.purpose) return false;
  if (
    search.location &&
    ![p.location, p.neighborhood].some(
      (item) => normalizeText(item) === normalizeText(search.location!),
    )
  )
    return false;
  if (search.type && normalizeText(p.type) !== normalizeText(search.type)) return false;
  if (
    search.status &&
    !(p.status
      ? normalizeText(p.status) === normalizeText(search.status)
      : text.includes(normalizeText(search.status)))
  )
    return false;
  if (search.minPrice && p.price > 0 && p.price < search.minPrice) return false;
  if (search.maxPrice && p.price > 0 && p.price > search.maxPrice) return false;
  if (
    (search.bedrooms && p.bedrooms < search.bedrooms) ||
    (search.suites && p.suites < search.suites) ||
    (search.parking && p.parking < search.parking)
  )
    return false;
  if (
    search.features?.some(
      (feature) =>
        !normalizeText([p.neighborhood, ...p.features].join(" ")).includes(normalizeText(feature)),
    )
  )
    return false;
  if (
    search.condominio &&
    !normalizeText(p.name).includes(normalizeText(search.condominio)) &&
    p.code !== search.condominio.replace(/^IM\s*/i, "")
  )
    return false;
  return !search.description || matchesDescription(search.description, text, p);
}
