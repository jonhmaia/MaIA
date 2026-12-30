import Campo from "./Campo";
import MarcasCarrossel from "./MarcasCarrossel";

export default function Provas() {
  return (
    <section className="provas" id="marcas" aria-labelledby="provas-titulo">
      <div className="shell">
        <h2 id="provas-titulo" className="srOnly">
          Resultados e marcas parceiras
        </h2>

        <Campo>
          <dl className="numeros">
            <div data-stagger>
              <dt data-stagger-item>
                projetos entregues
                <span className="numerosNota numerosBroto">Cada broto é um deles.</span>
              </dt>
              <dd data-stagger-item>+70</dd>
            </div>
            <div>
              <dt>
                em impacto positivo nas empresas
                <span className="numerosNota">É a raiz que eles deixaram.</span>
              </dt>
              <dd>
                <span aria-hidden="true">
                  <span className="numerosMoeda">R$</span>1,5 bi
                </span>
                <span className="srOnly">1,5 bilhão de reais</span>
              </dd>
            </div>
          </dl>
        </Campo>

        <MarcasCarrossel />
      </div>
    </section>
  );
}
