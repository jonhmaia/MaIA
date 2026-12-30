import type { CSSProperties } from "react";
import { marcas, type MarcaSlug } from "@/content/marcas";

/** Logo parceira em uma cor. `area` equaliza o peso visual entre logos largas e altas. */
export default function Marca({ slug, area = 5200 }: { slug: MarcaSlug; area?: number }) {
  const { nome, w, h } = marcas[slug];
  const largura = Math.round(Math.sqrt(area * (w / h)));

  return (
    <span
      className="marca"
      role="img"
      aria-label={nome}
      style={
        {
          "--marca": `url(/marcas/${slug}.webp)`,
          "--marca-w": `${largura}px`,
          aspectRatio: `${w} / ${h}`,
        } as CSSProperties
      }
    />
  );
}
