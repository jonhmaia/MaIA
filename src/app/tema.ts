export type Tema = "dark" | "light";

export const TEMA_CHAVE = "maia-tema";

/** Roda inline no <head>: preferência salva, senão a do sistema, senão noite. */
export const TEMA_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${TEMA_CHAVE}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t})()`;
