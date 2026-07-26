"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const faqs = [
  {
    q: "Que tipos de projeto a MaIA desenvolve?",
    a: "Sites, sistemas sob medida, agentes de IA, automação de processos e refatoração de sistemas — da primeira versão ao produto em evolução contínua.",
  },
  {
    q: "Vocês trabalham com uma ideia ainda não validada?",
    a: "Sim. Começamos pelo diagnóstico para esclarecer o problema, o público e o menor caminho até uma versão útil em operação.",
  },
  {
    q: "Quanto tempo leva um projeto?",
    a: "Depende do escopo. Projetos focados podem sair em semanas; sistemas maiores seguem ciclos curtos com entregas progressivas e previsíveis.",
  },
  {
    q: "Como o orçamento é definido?",
    a: "A partir do diagnóstico: alinhamos objetivo, complexidade e prioridades. Você recebe uma proposta clara antes de qualquer desenvolvimento.",
  },
  {
    q: "Posso contratar apenas uma primeira versão?",
    a: "Pode. Muitos projetos começam com um MVP ou primeira versão operacional e evoluem conforme o uso real.",
  },
  {
    q: "A MaIA assume projetos já existentes?",
    a: "Sim. Avaliamos o código, a arquitetura e os riscos, e propomos um plano de correção, evolução ou reconstrução parcial.",
  },
  {
    q: "Existe suporte depois da entrega?",
    a: "Sim. Acompanhamos o lançamento, estabilizamos o que for necessário e seguimos com melhorias quando fizer sentido para o negócio.",
  },
];

export default function FaqAccordion() {
  const root = useRef<HTMLDivElement>(null);
  const panels = useRef<Array<HTMLDivElement | null>>([]);
  const hydrated = useRef(false);
  const [openIndex, setOpenIndex] = useState(0);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Primeiro run só sincroniza o estado inicial vindo do SSR — sem animar
      const instant = !hydrated.current || reduceMotion;
      hydrated.current = true;

      panels.current.forEach((panel, i) => {
        if (!panel) return;

        const inner = panel.firstElementChild;
        const isOpen = i === openIndex;

        if (instant) {
          gsap.set(panel, { height: isOpen ? "auto" : 0, autoAlpha: isOpen ? 1 : 0 });
          if (inner) gsap.set(inner, { y: 0, opacity: isOpen ? 1 : 0 });
          return;
        }

        gsap.to(panel, {
          height: isOpen ? "auto" : 0,
          autoAlpha: isOpen ? 1 : 0,
          duration: isOpen ? 0.52 : 0.38,
          ease: isOpen ? "power3.out" : "power2.in",
          overwrite: true,
          onComplete: () => {
            if (isOpen) gsap.set(panel, { height: "auto" });
            ScrollTrigger.refresh();
          },
        });

        if (inner) {
          gsap.to(inner, {
            y: isOpen ? 0 : -8,
            opacity: isOpen ? 1 : 0,
            duration: isOpen ? 0.46 : 0.24,
            delay: isOpen ? 0.08 : 0,
            ease: "power2.out",
            overwrite: true,
          });
        }
      });
    },
    { dependencies: [openIndex], scope: root },
  );

  return (
    <div className="faqAccordion" ref={root}>
      {faqs.map((item, index) => {
        const isOpen = index === openIndex;

        return (
          <div key={item.q} className={`faqRow${isOpen ? " is-open" : ""}`}>
            <h3 className="faqRowHeading">
              <button
                type="button"
                id={`faq-trigger-${index}`}
                className="faqTrigger"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${index}`}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className="faqNum">{String(index + 1).padStart(2, "0")}</span>
                <span className="faqQuestion">{item.q}</span>
                <span className="faqToggle" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            </h3>

            <div
              id={`faq-panel-${index}`}
              className="faqAnswer"
              role="region"
              aria-labelledby={`faq-trigger-${index}`}
              ref={(el) => {
                panels.current[index] = el;
              }}
            >
              <div className="faqAnswerInner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
