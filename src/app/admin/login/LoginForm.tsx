"use client";

import Image from "next/image";
import { useActionState } from "react";
import { loginAction, type AuthFormState } from "@/lib/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    loginAction,
    undefined,
  );

  return (
    <form className="loginCard" action={formAction}>
      <Image
        src="/logo.png"
        alt="MaIA"
        width={112}
        height={32}
        className="loginLogo"
        priority
      />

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

      <button className="pillButton pillButtonMint loginSubmit" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar no painel"}
      </button>
    </form>
  );
}
