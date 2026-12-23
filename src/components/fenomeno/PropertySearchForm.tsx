import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { LOCATIONS, TYPES, type Property } from "@/data/properties";
import { amenities, statuses, type PropertySearch } from "@/lib/property-search";

type Props = {
  properties: Property[];
  initial?: PropertySearch;
  sidebar?: boolean;
  onSubmit: (search: PropertySearch) => void;
};
const saleRanges = [
  { label: "Até R$ 1 milhão", maxPrice: 1000000 },
  { label: "R$ 1 a 3 milhões", minPrice: 1000000, maxPrice: 3000000 },
  { label: "R$ 3 a 5 milhões", minPrice: 3000000, maxPrice: 5000000 },
  { label: "Acima de R$ 5 milhões", minPrice: 5000000 },
];
const rentalRanges = [
  { label: "Até R$ 3 mil/mês", maxPrice: 3000 },
  { label: "R$ 3 a 6 mil/mês", minPrice: 3000, maxPrice: 6000 },
  { label: "R$ 6 a 12 mil/mês", minPrice: 6000, maxPrice: 12000 },
  { label: "A partir de R$ 12 mil/mês", minPrice: 12000 },
];

export function PropertySearchForm({ properties, initial, sidebar, onSubmit }: Props) {
  const [values, setValues] = useState<PropertySearch>(initial ?? { purpose: "venda" });
  const ranges = values.purpose === "aluguel" ? rentalRanges : saleRanges;
  const [expanded, setExpanded] = useState(
    sidebar || Boolean(initial?.bedrooms || initial?.suites || initial?.parking),
  );
  const [describe, setDescribe] = useState(Boolean(initial?.description));
  const patch = (change: Partial<PropertySearch>) => setValues((prev) => ({ ...prev, ...change }));
  const locations = [
    ...new Set(
      [...LOCATIONS, ...properties.flatMap((p) => [p.location, p.neighborhood])].filter(Boolean),
    ),
  ].sort();
  const types = [...new Set([...TYPES, ...properties.map((p) => p.type)].filter(Boolean))];
  function selection(
    key: "location" | "type" | "status",
    label: string,
    options: readonly string[],
    placeholder: string,
  ) {
    return (
      <label className="pf-field">
        <span>{label}</span>
        <select
          aria-label={label}
          value={values[key] ?? ""}
          onChange={(e) => patch({ [key]: e.target.value || undefined })}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    );
  }
  function shortcut(label: string, active: boolean, action: () => void) {
    return (
      <button key={label} type="button" aria-pressed={active} className="pf-chip" onClick={action}>
        {label}
      </button>
    );
  }
  const chosenRange = ranges.find(
    (r) => r.minPrice === values.minPrice && r.maxPrice === values.maxPrice,
  )?.label;
  return (
    <form
      className={"property-search " + (sidebar ? "property-search-side" : "")}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...values, description: describe ? values.description : undefined });
      }}
    >
      <div className="pf-heading">
        <h2>{sidebar ? "Filtrar imóveis" : "Pesquise imóveis"}</h2>
        <div className="pf-purpose">
          {(["venda", "aluguel"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={values.purpose === p}
              onClick={() => {
                if (values.purpose !== p)
                  patch({ purpose: p, minPrice: undefined, maxPrice: undefined });
              }}
            >
              {p === "venda" ? "Comprar" : "Alugar"}
            </button>
          ))}
        </div>
      </div>
      <div className="pf-modes">
        {[false, true].map((mode) => (
          <button
            key={String(mode)}
            type="button"
            aria-pressed={describe === mode}
            onClick={() => setDescribe(mode)}
          >
            {mode ? "Descreva seu imóvel ideal" : "Buscar por filtros"}
          </button>
        ))}
      </div>
      {describe && (
        <label className="pf-field">
          <span>O que você procura?</span>
          <textarea
            value={values.description ?? ""}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Apartamento frente mar com 3 suítes"
            rows={2}
          />
        </label>
      )}
      <div className="pf-grid">
        {selection("location", "Localização", locations, "Cidade ou bairro")}
        {selection("type", "Tipo de imóvel", types, "Todos os tipos")}
        {selection(
          "status",
          "Status do imóvel",
          Array.from(
            new Set([
              ...statuses,
              ...properties.map((p) => p.status).filter((s): s is string => Boolean(s)),
            ]),
          ),
          "Todos os status",
        )}
        <label className="pf-field">
          <span>Valor aproximado</span>
          <select
            aria-label="Valor aproximado"
            value={chosenRange ?? (values.minPrice || values.maxPrice ? "custom" : "")}
            onChange={(e) => {
              const r = ranges.find((v) => v.label === e.target.value);
              patch({ minPrice: r?.minPrice, maxPrice: r?.maxPrice });
            }}
          >
            <option value="">Todas as faixas</option>
            {ranges.map((r) => (
              <option key={r.label}>{r.label}</option>
            ))}
            {!chosenRange && (values.minPrice || values.maxPrice) ? (
              <option value="custom">Personalizado</option>
            ) : null}
          </select>
        </label>
      </div>
      <fieldset>
        <legend>Atalhos de busca</legend>
        <div className="pf-chips">
          {amenities.map((a) => {
            const chosen = values.features ?? [];
            return shortcut(a, chosen.includes(a), () =>
              patch({
                features: chosen.includes(a) ? chosen.filter((v) => v !== a) : [...chosen, a],
              }),
            );
          })}
          {shortcut("Coberturas", values.type === "Cobertura", () =>
            patch({ type: values.type === "Cobertura" ? undefined : "Cobertura" }),
          )}
          {shortcut("3+ suítes", values.suites === 3, () =>
            patch({ suites: values.suites === 3 ? undefined : 3 }),
          )}
          {shortcut("2+ vagas", values.parking === 2, () =>
            patch({ parking: values.parking === 2 ? undefined : 2 }),
          )}
        </div>
      </fieldset>
      <button
        type="button"
        aria-expanded={expanded}
        className="pf-expand"
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal size={16} />
        {expanded ? "Recolher filtros adicionais" : "Mais filtros"}
      </button>
      {expanded && (
        <div className="pf-extra">
          <div className="pf-counts">
            {(
              [
                ["bedrooms", "Quartos"],
                ["suites", "Suítes"],
                ["parking", "Vagas"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="pf-field">
                <span>{label}</span>
                <select
                  aria-label={label}
                  value={values[key] ?? ""}
                  onChange={(e) => patch({ [key]: Number(e.target.value) || undefined })}
                >
                  <option value="">Qualquer</option>
                  {Array.from(new Set([1, 2, 3, 4, ...(values[key] ? [values[key]] : [])])).map(
                    (n) => (
                      <option key={n} value={n}>
                        {n}+
                      </option>
                    ),
                  )}
                </select>
              </label>
            ))}
          </div>
          <div className="pf-grid">
            {(
              [
                ["minPrice", "Preço mínimo"],
                ["maxPrice", "Preço máximo"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="pf-field">
                <span>{label}</span>
                <input
                  type="number"
                  step="any"
                  min={key === "maxPrice" ? (values.minPrice ?? 0) : 0}
                  max={key === "minPrice" ? values.maxPrice : undefined}
                  value={values[key] ?? ""}
                  placeholder="R$"
                  onChange={(e) => patch({ [key]: Number(e.target.value) || undefined })}
                />
              </label>
            ))}
          </div>
        </div>
      )}
      <label className="pf-field">
        <span>Busca rápida</span>
        <input
          type="search"
          placeholder="Nome, condomínio ou código"
          value={values.condominio ?? ""}
          onChange={(e) => patch({ condominio: e.target.value })}
        />
      </label>
      <button className="pf-submit">
        <Search size={17} /> Buscar imóveis
      </button>
      {sidebar && (
        <button
          className="pf-expand"
          type="button"
          onClick={() => {
            setValues({});
            setDescribe(false);
            onSubmit({});
          }}
        >
          Limpar filtros
        </button>
      )}
    </form>
  );
}
