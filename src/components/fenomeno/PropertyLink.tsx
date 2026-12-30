import type { ComponentProps } from "react";
import { propertyPath } from "@/lib/property-link";

type PropertyLinkProps = Omit<ComponentProps<"a">, "href" | "onClick" | "onKeyDown"> & {
  code: string;
  onPreview: (trigger: HTMLAnchorElement) => void;
};

export function PropertyLink({ code, onPreview, ...props }: PropertyLinkProps) {
  return (
    <a
      {...props}
      href={propertyPath(code)}
      aria-haspopup="dialog"
      onClick={(event) => {
        // Preserve native link actions such as Ctrl/Cmd-click and opening a new tab.
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        onPreview(event.currentTarget);
      }}
      onKeyDown={(event) => {
        if (
          event.key === " " &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey
        ) {
          event.preventDefault();
          onPreview(event.currentTarget);
        }
      }}
    />
  );
}
