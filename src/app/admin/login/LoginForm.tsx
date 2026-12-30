"use client";

import { useActionState } from "react";
import Wordmark from "@/app/Wordmark";
import { loginAction, type AuthFormState } from "@/lib/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    loginAction,
    undefined,
  );

  return (
    <form className="loginCard" action={formAction}>
      <Wordmark />

      <div className="loginHeading">
        <h1>Painel de projetos</h1>
        <p>Acesse para cadastrar e gerenciar os cases exibidos no site.</p>
      </div>

      <label className="fieldLabel" htmlFor="email">
        E-mail
      </label>
      <input
        className="fieldInput"
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="voce@maiainteligencia.com.br"
        required
      />

      <label className="fieldLabel" htmlFor="password">
        Senha
      </label>
      <input
        className="fieldInput"
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        required
      />

      {state?.error ? (
        <p className="formError" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="botao botaoCheio loginSubmit" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar no painel"}
      </button>
    </form>
  );
}
