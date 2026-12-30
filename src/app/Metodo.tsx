"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const etapas = [
  {
    titulo: "Diagnóstico",
    texto: "Entendemos o problema, o contexto e o objetivo de negócio antes de falar em solução.",
  },
  {
    titulo: "Direção",
    texto: "Definimos escopo, migração e operação antes de construir. Fica claro o que entra agora e o que fica para depois.",
  },
  {
    titulo: "Construção",
    texto: "Desenvolvemos em ciclos curtos. Você acompanha cada entrega e fala direto com quem constrói.",
  },
  {
    titulo: "Lançamento e evolução",
    texto: "Colocamos no ar, acompanhamos o uso real e melhoramos o que o negócio precisa fazer crescer.",
  },
];

export default function Metodo() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // A raiz desce junto com a leitura; a árvore acima do chão já está visível
        gsap.fromTo(
          "[data-raiz]",
          { "--cresce": "34%" },
          {
            "--cresce": "120%",
            ease: "none",
            scrollTrigger: { trigger: "[data-raiz]", start: "top 45%", end: "bottom 85%", scrub: 0.6 },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="metodo" id="como-trabalhamos" aria-labelledby="metodo-titulo">
      <div className="shell metodoGrade">
        <div className="metodoRaiz" data-raiz aria-hidden="true" />

        <div className="metodoTexto">
          <div className="metodoIntro" data-reveal>
            <h2 id="metodo-titulo">Primeiro a raiz, depois a copa.</h2>
            <p>
              O cerrado é conhecido como floresta invertida: boa parte da planta vive debaixo da
              terra, e é isso que a mantém de pé na seca. Construímos tecnologia do mesmo jeito.
            </p>
          </div>

          <ol className="etapas">
            {etapas.map((etapa) => (
              <li key={etapa.titulo} data-reveal>
                <h3>{etapa.titulo}</h3>
                <p>{etapa.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
