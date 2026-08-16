"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { ProjetoMaia } from "@/lib/projetos";

function ArrowUpRightIcon() {
  return (
    <svg
      className="pillButtonIcon"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 10.5 10.5 3.5M10.5 3.5H5.25M10.5 3.5v5.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ direction }: { direction: "prev" | "next" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={direction === "prev" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProjectsCarousel({ projetos }: { projetos: ProjetoMaia[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const total = projetos.length;

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;

      const clamped = Math.max(0, Math.min(index, total - 1));
      const slide = track.children.item(clamped);
      if (!(slide instanceof HTMLElement)) return;

      const left =
        slide.getBoundingClientRect().left -
        track.getBoundingClientRect().left +
        track.scrollLeft;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    },
    [total],
  );

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const trackLeft = track.getBoundingClientRect().left;
    let nearest = 0;
    let nearestDistance = Infinity;

    Array.from(track.children).forEach((child, index) => {
      if (!(child instanceof HTMLElement)) return;
      const distance = Math.abs(child.getBoundingClientRect().left - trackLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
    });

    setCurrent(nearest);
  }, []);

  return (
    <div
      className="projectsCarousel"
      data-reveal
      role="region"
      aria-roledescription="carrossel"
      aria-label="Projetos MaIA"
    >
      <div
        className="projectsTrack"
        ref={trackRef}
        onScroll={handleScroll}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollToIndex(current - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollToIndex(current + 1);
          }
        }}
      >
        {projetos.map((projeto, index) => (
          <div
            className="projectsSlide"
            key={projeto.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${total}`}
          >
            <article className={`projectCase${index % 2 === 1 ? " projectCaseReverse" : ""}`}>
              <div className="projectCopy">
                <div className="projectClient">
                  {projeto.logo_url ? (
                    <Image
                      src={projeto.logo_url}
                      alt={projeto.marca}
                      width={140}
                      height={40}
                      className="projectClientLogo"
                    />
                  ) : (
                    <strong className="projectClientName">{projeto.marca}</strong>
                  )}
                  {projeto.dominio_mercado ? <span>{projeto.dominio_mercado}</span> : null}
                </div>

                <dl className="projectFacts">
                  {projeto.desafio ? (
                    <div>
                      <dt>Desafio</dt>
                      <dd>{projeto.desafio}</dd>
                    </div>
                  ) : null}
                  {projeto.solucao ? (
                    <div>
                      <dt>Solução</dt>
                      <dd>{projeto.solucao}</dd>
                    </div>
                  ) : null}
                  {projeto.resultado ? (
                    <div>
                      <dt>Resultado</dt>
                      <dd>{projeto.resultado}</dd>
                    </div>
                  ) : null}
                </dl>

                {projeto.site_url ? (
                  <a
                    className="projectVisit"
                    href={projeto.site_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visitar site <ArrowUpRightIcon />
                  </a>
                ) : null}
              </div>

              <div className="projectVisual">
                <div className="projectScreen">
                  <div className="projectScreenBar">
                    <i /><i /><i />
                  </div>
                  {projeto.media_type === "site" && projeto.embed_url ? (
                    <iframe
                      className="projectScreenLive"
                      src={projeto.embed_url}
                      title={`Site ${projeto.marca}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      tabIndex={-1}
                    />
                  ) : projeto.imagem_url ? (
                    <div className="projectScreenShot">
                      <Image
                        src={projeto.imagem_url}
                        alt={`Projeto ${projeto.marca}`}
                        width={840}
                        height={560}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>

      {total > 1 ? (
        <div className="projectsNav">
          <span className="projectsCounter" aria-live="polite">
            {String(current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>

          <div className="projectsNavButtons">
            <button
              className="projectsArrow"
              type="button"
              onClick={() => scrollToIndex(current - 1)}
              disabled={current === 0}
              aria-label="Projeto anterior"
            >
              <ChevronIcon direction="prev" />
            </button>
            <button
              className="projectsArrow"
              type="button"
              onClick={() => scrollToIndex(current + 1)}
              disabled={current === total - 1}
              aria-label="Próximo projeto"
            >
              <ChevronIcon direction="next" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
