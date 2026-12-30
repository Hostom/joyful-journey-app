import { lazy, Suspense, useState } from "react";
import type { Property } from "@/data/properties";

const PropertyDetailModal = lazy(() =>
  import("@/components/fenomeno/PropertyDetailModal").then((m) => ({
    default: m.PropertyDetailModal,
  })),
);

export function usePropertyPreview() {
  const [preview, setPreview] = useState<{ property: Property; trigger: HTMLElement } | null>(null);

  function openPreview(property: Property, trigger: HTMLElement) {
    setPreview({ property, trigger });
  }

  const modal = preview && (
    <Suspense
      fallback={
        <div
          role="status"
          className="fixed inset-0 z-50 grid place-items-center bg-forest-deep/80 text-white"
        >
          Carregando imóvel…
        </div>
      }
    >
      <PropertyDetailModal
        property={preview.property}
        isOpen
        returnFocusTo={preview.trigger}
        onClose={() => setPreview(null)}
      />
    </Suspense>
  );

  return { openPreview, modal };
}
