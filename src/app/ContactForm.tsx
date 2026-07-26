"use client";

import { useState, type FormEvent } from "react";

const MAIL = "contato@maiainteligencia.com.br";

const services = [
  "Site ou landing page",
  "Sistema sob medida",
  "Agentes de IA",
  "Automação de processos",
] as const;

export default function ContactForm() {
  const [pickedServices, setPickedServices] = useState<string[]>([]);

  function toggleService(service: string) {
    setPickedServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const name = String(data.get("nome") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("whatsapp") ?? "").trim();
    const details = String(data.get("detalhes") ?? "").trim();

    const body = [
      `Nome: ${name}`,
      `E-mail: ${email}`,
      phone ? `WhatsApp: ${phone}` : null,
      `Serviço: ${pickedServices.length ? pickedServices.join(", ") : "A definir"}`,
      "",
      "Projeto:",
      details,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const subject = `Novo projeto — ${name || "contato pelo site"}`;
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="touchForm" onSubmit={handleSubmit}>
      <fieldset className="touchGroup">
        <legend className="touchLabel">Serviço</legend>
        <div className="touchChips">
          {services.map((service) => {
            const active = pickedServices.includes(service);

            return (
              <button
                key={service}
                type="button"
                className={`touchChip${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => toggleService(service)}
              >
                {service}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="touchFields">
        <div className="touchRow">
          <label className="touchInput">
            <span>Nome completo*</span>
            <input name="nome" type="text" required autoComplete="name" />
          </label>

          <label className="touchInput">
            <span>E-mail*</span>
            <input name="email" type="email" required autoComplete="email" />
          </label>
        </div>

        <label className="touchInput">
          <span>WhatsApp (opcional)</span>
          <input name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" />
        </label>

        <label className="touchInput touchInputArea">
          <span>Sobre o projeto*</span>
          <textarea
            name="detalhes"
            required
            rows={3}
            placeholder="Qual é o problema, o prazo e o que já existe hoje."
          />
        </label>
      </div>

      <button className="pillButton pillButtonLight touchSubmit" type="submit">
        Enviar mensagem
      </button>
    </form>
  );
}
