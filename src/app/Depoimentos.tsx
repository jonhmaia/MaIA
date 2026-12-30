import type { Depoimento } from "@/content/depoimentos";
import Marca from "./Marca";

export default function Depoimentos({ itens }: { itens: Depoimento[] }) {
  return (
    <section className="secao" id="depoimentos" aria-labelledby="depoimentos-titulo">
      <div className="shell">
        <div className="secaoTopo" data-reveal>
          <h2 id="depoimentos-titulo">Quem lidera a empresa conta como foi.</h2>
        </div>

        <div className="depoimentos">
          {itens.map((item) => (
            <figure key={item.marca} className="depoimento" data-reveal>
              <div className="depoimentoMarca">
                <Marca slug={item.marca} area={4200} />
              </div>

              {item.texto ? (
                <blockquote>
                  <p>“{item.texto}”</p>
                </blockquote>
              ) : (
                <div className="depoimentoPendente">
                  <p className="depoimentoAviso">Aguardando texto aprovado. Não aparece em produção.</p>
                  <p>{item.pauta}</p>
                </div>
              )}

              <figcaption>
                <strong>{item.nome}</strong>
                <span>{item.cargo}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
