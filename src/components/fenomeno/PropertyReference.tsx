import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { propertyPath } from "@/lib/property-link";

export function PropertyReference({ code, showCode = true }: { code: string; showCode?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    const url = new URL(propertyPath(code), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setManualUrl("");
    } catch {
      setCopied(false);
      setManualUrl(url);
    }
  }

  return (
    <div
      className={
        showCode ? "mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" : "relative text-sm"
      }
    >
      {showCode && <span className="font-mono text-xs tracking-wider">IM{code}</span>}
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-semibold hover:underline"
        aria-live="polite"
      >
        {copied ? <Check size={16} /> : <Link2 size={16} />}
        {copied ? "Link copiado" : "Copiar link"}
      </button>
      {manualUrl && (
        <label
          className={
            showCode
              ? "w-full"
              : "absolute z-20 top-full right-0 w-64 bg-cream-foundation p-4 border border-gold-champagne rounded-lg shadow-md"
          }
        >
          Selecione e copie o link do imóvel
          <input
            readOnly
            value={manualUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-1 w-full rounded border border-current bg-transparent p-2"
          />
        </label>
      )}
    </div>
  );
}
