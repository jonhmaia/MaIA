"use client";

import { useActionState, useMemo, useState } from "react";
import { saveProjetoAction, type ProjetoFormState } from "@/lib/actions/projetos";
import type { ProjetoMaia } from "@/lib/projetos";

type ProjetoFormProps = {
  projeto?: ProjetoMaia;
};

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function ProjetoForm({ projeto }: ProjetoFormProps) {
  const [state, formAction, pending] = useActionState<ProjetoFormState, FormData>(
    saveProjetoAction,
    undefined,
  );

  const [mediaType, setMediaType] = useState<"site" | "imagem">(
    projeto?.media_type ?? "imagem",
  );
  const [marca, setMarca] = useState(projeto?.marca ?? "");
  const [slug, setSlug] = useState(projeto?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(projeto));
  const [dominioMercado, setDominioMercado] = useState(projeto?.dominio_mercado ?? "");
  const [siteUrl, setSiteUrl] = useState(projeto?.site_url ?? "");
  const [desafio, setDesafio] = useState(projeto?.desafio ?? "");
  const [solucao, setSolucao] = useState(projeto?.solucao ?? "");
  const [resultado, setResultado] = useState(projeto?.resultado ?? "");
  const [embedUrl, setEmbedUrl] = useState(projeto?.embed_url ?? "");
  const [imagemPreview, setImagemPreview] = useState<string | null>(
    projeto?.imagem_url ?? null,
  );
  const [logoPreview, setLogoPreview] = useState<string | null>(projeto?.logo_url ?? null);

  const slugPlaceholder = useMemo(() => slugify(marca) || "nome-da-marca", [marca]);

  return (
    <div className="formWithPreview">
      <form className="adminForm" action={formAction}>
        {projeto ? <input type="hidden" name="id" value={projeto.id} /> : null}
        <input type="hidden" name="imagem_url_atual" value={projeto?.imagem_url ?? ""} />
        <input type="hidden" name="logo_url_atual" value={projeto?.logo_url ?? ""} />

        <section className="formPanel" aria-labelledby="form-identidade">
          <h2 id="form-identidade">Marca</h2>

          <div className="formGrid">
            <div className="formField">
              <label className="fieldLabel" htmlFor="marca">
                Marca *
              </label>
              <input
                className="fieldInput"
                id="marca"
                name="marca"
                type="text"
                placeholder="Ex.: ShipSmart"
                value={marca}
                onChange={(event) => {
                  setMarca(event.target.value);
                  if (!slugTouched) setSlug(slugify(event.target.value));
                }}
                required
              />
            </div>

            <div className="formField">
              <label className="fieldLabel" htmlFor="slug">
                Slug
              </label>
              <input
                className="fieldInput"
                id="slug"
                name="slug"
                type="text"
                placeholder={slugPlaceholder}
                value={slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(event.target.value);
                }}
              />
              <p className="fieldHint">Gerado automaticamente a partir da marca.</p>
            </div>

            <div className="formField">
              <label className="fieldLabel" htmlFor="dominio_mercado">
                Domínio do mercado
              </label>
              <input
                className="fieldInput"
                id="dominio_mercado"
                name="dominio_mercado"
                type="text"
                placeholder="Ex.: Logística e comércio exterior"
                value={dominioMercado}
                onChange={(event) => setDominioMercado(event.target.value)}
              />
            </div>

            <div className="formField">
              <label className="fieldLabel" htmlFor="site_url">
                URL do site (link externo)
              </label>
              <input
                className="fieldInput"
                id="site_url"
                name="site_url"
                type="url"
                placeholder="https://exemplo.com.br"
                value={siteUrl}
                onChange={(event) => setSiteUrl(event.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="formPanel" aria-labelledby="form-case">
          <h2 id="form-case">Case</h2>

          <div className="formField">
            <label className="fieldLabel" htmlFor="desafio">
              Desafio
            </label>
            <textarea
              className="fieldTextarea"
              id="desafio"
              name="desafio"
              rows={3}
              placeholder="O que travava a operação do cliente?"
              value={desafio}
              onChange={(event) => setDesafio(event.target.value)}
            />
          </div>

          <div className="formField">
            <label className="fieldLabel" htmlFor="solucao">
              Solução
            </label>
            <textarea
              className="fieldTextarea"
              id="solucao"
              name="solucao"
              rows={3}
              placeholder="O que a MaIA construiu?"
              value={solucao}
              onChange={(event) => setSolucao(event.target.value)}
            />
          </div>

          <div className="formField">
            <label className="fieldLabel" htmlFor="resultado">
              Resultado
            </label>
            <textarea
              className="fieldTextarea"
              id="resultado"
              name="resultado"
              rows={3}
              placeholder="O que mudou depois da entrega?"
              value={resultado}
              onChange={(event) => setResultado(event.target.value)}
            />
          </div>
        </section>

        <section className="formPanel" aria-labelledby="form-media">
          <h2 id="form-media">Mídia do case</h2>

          <div className="mediaToggle" role="radiogroup" aria-label="Tipo de mídia">
            <label className={`mediaOption${mediaType === "imagem" ? " mediaOptionOn" : ""}`}>
              <input
                type="radio"
                name="media_type"
                value="imagem"
                checked={mediaType === "imagem"}
                onChange={() => setMediaType("imagem")}
              />
              Imagem ilustrativa
            </label>
            <label className={`mediaOption${mediaType === "site" ? " mediaOptionOn" : ""}`}>
              <input
                type="radio"
                name="media_type"
                value="site"
                checked={mediaType === "site"}
                onChange={() => setMediaType("site")}
              />
              Site (embed)
            </label>
          </div>

          {mediaType === "imagem" ? (
            <div className="formField">
              <label className="fieldLabel" htmlFor="imagem_file">
                Imagem ilustrativa *
              </label>
              <input
                className="fieldInput fieldFile"
                id="imagem_file"
                name="imagem_file"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setImagemPreview(file ? URL.createObjectURL(file) : projeto?.imagem_url ?? null);
                }}
              />
              <p className="fieldHint">PNG, JPG, WebP ou SVG até 5 MB.</p>
            </div>
          ) : (
            <div className="formField">
              <label className="fieldLabel" htmlFor="embed_url">
                URL de embed do site *
              </label>
              <input
                className="fieldInput"
                id="embed_url"
                name="embed_url"
                type="url"
                placeholder="https://site-do-cliente.com.br"
                value={embedUrl}
                onChange={(event) => setEmbedUrl(event.target.value)}
              />
              <p className="fieldHint">
                O site será exibido em um iframe na página inicial. Alguns sites bloqueiam embed —
                nesse caso, use uma imagem ilustrativa.
              </p>
            </div>
          )}

          <div className="formField">
            <label className="fieldLabel" htmlFor="logo_file">
              Logo da marca
            </label>
            <input
              className="fieldInput fieldFile"
              id="logo_file"
              name="logo_file"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setLogoPreview(file ? URL.createObjectURL(file) : projeto?.logo_url ?? null);
              }}
            />
          </div>
        </section>

        <section className="formPanel" aria-labelledby="form-publicacao">
          <h2 id="form-publicacao">Publicação</h2>

          <div className="formGrid">
            <div className="formField">
              <label className="fieldLabel" htmlFor="display_order">
                Ordem de exibição
              </label>
              <input
                className="fieldInput"
                id="display_order"
                name="display_order"
                type="number"
                min={0}
                step={1}
                defaultValue={projeto?.display_order ?? 0}
              />
              <p className="fieldHint">Menor número aparece primeiro.</p>
            </div>

            <label className="switchField" htmlFor="is_active">
              <input
                id="is_active"
                name="is_active"
                type="checkbox"
                defaultChecked={projeto?.is_active ?? true}
              />
              <span className="switchTrack" aria-hidden="true" />
              <span>
                Publicado no site
                <small>Desmarque para salvar como rascunho.</small>
              </span>
            </label>
          </div>
        </section>

        {state?.error ? (
          <p className="formError" role="alert">
            {state.error}
          </p>
        ) : null}

        <div className="formActions">
          <a className="adminGhostButton" href="/admin">
            Cancelar
          </a>
          <button className="pillButton pillButtonLight" type="submit" disabled={pending}>
            {pending ? "Salvando…" : projeto ? "Salvar alterações" : "Cadastrar projeto"}
          </button>
        </div>
      </form>

      <aside className="formPanel formPreviewPanel" aria-label="Prévia do case no site">
        <h2>Prévia no site</h2>

        <div className="formPreviewSite">
          <article className="projectCase">
            <div className="projectCopy">
              <div className="projectClient">
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoPreview} alt={marca || "Logo da marca"} className="projectClientLogo" />
                ) : (
                  <strong className="projectClientName">{marca || "Sua marca"}</strong>
                )}
                {dominioMercado ? <span>{dominioMercado}</span> : null}
              </div>

              <dl className="projectFacts">
                <div>
                  <dt>Desafio</dt>
                  <dd className={desafio ? undefined : "previewPlaceholder"}>
                    {desafio || "O desafio aparece aqui."}
                  </dd>
                </div>
                <div>
                  <dt>Solução</dt>
                  <dd className={solucao ? undefined : "previewPlaceholder"}>
                    {solucao || "A solução aparece aqui."}
                  </dd>
                </div>
                <div>
                  <dt>Resultado</dt>
                  <dd className={resultado ? undefined : "previewPlaceholder"}>
                    {resultado || "O resultado aparece aqui."}
                  </dd>
                </div>
              </dl>

              {siteUrl ? (
                <span className="projectVisit">
                  Visitar site
                  <svg
                    className="pillButtonIcon"
                    width="12"
                    height="12"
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
                </span>
              ) : null}
            </div>

            <div className="projectVisual">
              <div className="projectScreen">
                <div className="projectScreenBar">
                  <i /><i /><i />
                </div>
                {mediaType === "site" ? (
                  embedUrl ? (
                    <iframe
                      className="projectScreenLive"
                      src={embedUrl}
                      title={`Prévia do site ${marca || "do cliente"}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="projectScreenEmpty">Informe a URL de embed</div>
                  )
                ) : imagemPreview ? (
                  <div className="projectScreenShot">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagemPreview} alt="Prévia da imagem ilustrativa" />
                  </div>
                ) : (
                  <div className="projectScreenEmpty">Envie uma imagem ilustrativa</div>
                )}
              </div>
            </div>
          </article>
        </div>

        <p className="fieldHint">A prévia atualiza em tempo real conforme você preenche.</p>
      </aside>
    </div>
  );
}
