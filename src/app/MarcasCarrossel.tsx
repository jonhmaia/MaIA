"use client";

import { useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { marcas, type MarcaSlug } from "@/content/marcas";
import Marca from "./Marca";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const slugs = Object.keys(marcas) as MarcaSlug[];
/** Velocidade da faixa, em px por segundo */
const RITMO = 42;

/**
 * Marcas parceiras numa faixa contínua. São duas cópias da lista: quando a primeira sai inteira,
 * a segunda está no lugar dela. Com movimento reduzido vira a grade parada, só pelo CSS.
 */
export default function MarcasCarrossel() {
  const raiz = useRef<HTMLDivElement>(null);
  const faixa = useRef<HTMLDivElement>(null);
  const volta = useRef<gsap.core.Tween | null>(null);
  const arrasto = useRef<{ x: number; inicio: number } | null>(null);
  const [parada, setParada] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = faixa.current;
        if (!el) return;
        const tween = gsap.fromTo(
          el,
          { xPercent: 0 },
          { xPercent: -50, duration: el.scrollWidth / 2 / RITMO, ease: "none", repeat: -1, paused: true },
        );
        volta.current = tween;
        // Fora da tela não gasta quadro
        ScrollTrigger.create({
          trigger: raiz.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => tween.paused(!isActive),
          onRefresh: ({ isActive }) => tween.paused(!isActive),
        });
        return () => {
          volta.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: raiz },
  );

  /** Freia e retoma aos poucos, sem tranco */
  const andar = (sim: boolean) => {
    if (volta.current) gsap.to(volta.current, { timeScale: sim ? 1 : 0, duration: 0.5, ease: "power2.out", overwrite: true });
  };

  const pegar = (event: PointerEvent<HTMLDivElement>) => {
    if (!volta.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    arrasto.current = { x: event.clientX, inicio: volta.current.progress() };
    andar(false);
  };

  const puxar = (event: PointerEvent<HTMLDivElement>) => {
    const { current: pego } = arrasto;
    if (!pego || !volta.current || !faixa.current) return;
    const andou = (event.clientX - pego.x) / (faixa.current.scrollWidth / 2);
    volta.current.progress(gsap.utils.wrap(0, 1, pego.inicio - andou));
  };

  const soltar = (event: PointerEvent<HTMLDivElement>) => {
    if (!arrasto.current) return;
    arrasto.current = null;
    // Com o mouse ainda em cima, continua parada até ele sair
    if (!parada && event.pointerType !== "mouse") andar(true);
  };

  return (
    <div className="parceiras" ref={raiz} data-reveal>
      <div className="parceirasTopo">
        <h3>Marcas parceiras</h3>
        <button
          type="button"
          className="parceirasPausa"
          aria-label={parada ? "Mover as marcas" : "Parar as marcas"}
          onClick={() => {
            andar(parada);
            setParada(!parada);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={parada ? "M5 3v10l8-5z" : "M5.5 3v10M10.5 3v10"} />
          </svg>
        </button>
      </div>

      <div
        className="parceirasJanela"
        onPointerEnter={(event) => event.pointerType === "mouse" && andar(false)}
        onPointerLeave={(event) => event.pointerType === "mouse" && !parada && !arrasto.current && andar(true)}
        onPointerDown={pegar}
        onPointerMove={puxar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        <div className="parceirasFaixa" ref={faixa}>
          {[false, true].map((copia) => (
            <ul key={String(copia)} aria-hidden={copia || undefined}>
              {slugs.map((slug) => (
                <li key={slug}>
                  <Marca slug={slug} area={6800} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
