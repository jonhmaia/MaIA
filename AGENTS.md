<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:maia-design-rules -->
# Design MaIA: gravura do cerrado goiano

Fonte da verdade: a **hero** (`CenaCerrado`) nos dois temas. A regra completa e sempre aplicada está em [`.cursor/rules/maia-design.mdc`](.cursor/rules/maia-design.mdc).

Resumo obrigatório:

- Dois temas com o mesmo peso: noite (fundo `#0d131d`, tinta creme `#fcefd5`, lua) e dia (papel `#f7ecd6`, tinta marinho `#0e1628`, sol). Use sempre os tokens de `globals.css`, nunca cor fixa
- Vermelhão (`--accent`) é o ponto do "i": pouco, pequeno e redondo
- Ilustração em gravura de uma tinta, com fauna, flora e relevo do cerrado goiano (árvore é pequizeiro; nada que lembre cerejeira ou bonsai)
- Tema da companhia: **raízes profundas**. A raiz (`RaizProfunda`) desce pela margem esquerda, do pequizeiro à árvore branca; dela sai um fio fino entre as colunas que cai no rodapé como relâmpago. Não ocupar essa margem nem esse corredor
- Contato: todo CTA aponta para `#contato` e abre a `Conversa`, em cinco passos, com a raiz da árvore branca como progresso
- Títulos em Newsreader light; texto e interface em Figtree
- Botões pill; molduras com raio de 6px; listas separadas por linha fina em vez de cards
- Proibido: azul neon, roxo, gradiente decorativo, glow, glassmorphism, eyebrow em caixa alta
- Depoimento, número ou resultado de cliente só entra com fonte real e aprovação
- Motion com GSAP + `prefers-reduced-motion`
<!-- END:maia-design-rules -->
