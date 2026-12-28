import { useEffect, useState } from "react";
import type { Property } from "@/data/properties";
import { PropertyTour } from "./PropertyTour";

function isPreview(host: string) {
  return (
    import.meta.env.DEV ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    /\.(?:lovableproject(?:-dev)?\.com|gptengineer\.run|gpt-eng\.com)$/.test(host) ||
    /^(?:[a-z0-9-]*preview[a-z0-9-]*|project)--[a-z0-9-]+\.lovable\.app$/.test(host)
  );
}

export function LocalTourPreview({ properties }: { properties: Property[] }) {
  const [enabled, setEnabled] = useState(false);
  const [selectedCode, setSelectedCode] = useState("");
  const [clip, setClip] = useState<{ url: string; property: Property } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => setEnabled(isPreview(window.location.hostname)), []);
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip.url);
    },
    [clip],
  );
  const selected = properties.find((p) => p.code === selectedCode) ?? properties[0];
  if (!enabled || !selected) return null;
  return (
    <>
      <details className="local-tour-preview">
        <summary>Testar um vídeo na prévia</summary>
        <div className="local-tour-inputs">
          <p>
            Escolha um imóvel e um vídeo do seu dispositivo. O arquivo abre somente neste navegador.
          </p>
          <label>
            Imóvel do teste
            <select value={selected.code} onChange={(event) => setSelectedCode(event.target.value)}>
              {properties.map((p) => (
                <option key={p.code} value={p.code}>
                  IM{p.code} · {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Vídeo do dispositivo
            <input
              type="file"
              accept="video/mp4,video/webm,.mp4,.webm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (
                  !/\.(mp4|webm)$/i.test(file.name) &&
                  !["video/mp4", "video/webm"].includes(file.type)
                ) {
                  setError("Escolha um vídeo MP4 ou WebM.");
                  return;
                }
                setError("");
                const url = URL.createObjectURL(file);
                setClip({ url, property: { ...selected, videoUrl: url } });
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
        </div>
      </details>
      {clip && (
        <PropertyTour
          key={clip.url}
          properties={[clip.property]}
          code={clip.property.code}
          onClose={() => setClip(null)}
          onChange={() => {}}
        />
      )}
    </>
  );
}
