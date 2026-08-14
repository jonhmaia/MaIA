"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const services = [
  {
    title: "Sites",
    description:
      "Páginas rápidas, elegantes e pensadas para converter — do site institucional ao lançamento de produto.",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3 9h18" />
      </svg>
    ),
  },
  {
    title: "Sistemas",
    description:
      "Software sob medida para o jeito que sua empresa opera: do MVP validado à plataforma em escala.",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
      </svg>
    ),
  },
  {
    title: "Agentes de IA",
    description:
      "Assistentes que atendem, executam tarefas e liberam o time do operacional — com contexto do seu negócio.",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="2.1" />
        <circle cx="5" cy="7" r="1.5" />
        <circle cx="19" cy="8" r="1.5" />
        <circle cx="7" cy="18" r="1.5" />
        <circle cx="18" cy="17" r="1.5" />
        <path d="M10.3 10.8 6.5 8.2M13.7 10.6l3.8-2M10.5 13.6 8.1 16.7M13.9 13.8l3.1 2.5" />
      </svg>
    ),
  },
  {
    title: "Automação",
    description:
      "Fluxos que conectam ferramentas, cortam retrabalho e fazem o processo andar sem depender de planilha.",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="2" />
        <circle cx="4" cy="12" r="1.5" />
        <circle cx="20" cy="12" r="1.5" />
        <circle cx="12" cy="4" r="1.4" />
        <circle cx="12" cy="20" r="1.4" />
        <path d="M6 12h4M14 12h4M12 6v4M12 14v4" />
      </svg>
    ),
  },
  {
    title: "Refatoração",
    description:
      "Código e arquitetura legados revisados para estabilizar, acelerar entregas e destravar a evolução do produto.",
    icon: (
      <svg {...iconProps}>
        <path d="M8 7H5.6A2.6 2.6 0 0 0 3 9.6v0A2.6 2.6 0 0 0 5.6 12h12.8A2.6 2.6 0 0 1 21 14.6v0A2.6 2.6 0 0 1 18.4 17H16" />
        <path d="m8 7 2.4-2.4M8 7l2.4 2.4M16 17l-2.4-2.4M16 17l-2.4 2.4" />
      </svg>
    ),
  },
] as const;

export default function ServicesStair() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = root.current?.querySelector<HTMLElement>("[data-services-intro]");
        const cards = gsap.utils.toArray<HTMLElement>("[data-services-card]", root.current);
        const beams = gsap.utils.toArray<HTMLElement>("[data-services-beam]", root.current);

        if (intro) {
          gsap.from(intro.children, {
            autoAlpha: 0,
            y: 36,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: intro,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          });
        }

        if (cards.length) {
          gsap.set(cards, { autoAlpha: 0, y: 40 });
          gsap.set(beams, { scaleX: 0, transformOrigin: "left center" });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.current?.querySelector("[data-services-grid]") ?? root.current,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          });

          tl.to(cards, {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            stagger: {
              each: 0.1,
              from: "start",
            },
            ease: "power3.out",
          }).to(
            beams,
            {
              scaleX: 1,
              duration: 0.55,
              stagger: 0.1,
              ease: "power2.out",
              clearProps: "transform",
            },
            "-=0.5",
          );
        }
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="servicesBlock" ref={root}>
      <div className="servicesIntro" data-services-intro>
        <h2 id="services-heading">O que construímos</h2>
        <p>
          Da presença digital à operação inteligente — tecnologia sob medida para crescer com
          clareza.
        </p>
      </div>

      <div className="servicesShowcase" aria-label="Serviços da MaIA">
        <div className="servicesGrid" data-services-grid>
          {services.map((service, index) => (
            <article className="serviceCard" data-services-card key={service.title}>
              <span className="serviceCardMark" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="serviceCardTop">
                <span className="serviceCardIndex">{String(index + 1).padStart(2, "0")}</span>
                <span className="serviceCardIcon">{service.icon}</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span className="serviceCardBeam" data-services-beam aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
