# MaIA

Site da MaIA Inteligência Artificial.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Conteúdo

- **Depoimentos:** `src/content/depoimentos.ts`. Um depoimento só vai para produção quando `texto` tem a fala aprovada pela pessoa. Em desenvolvimento e em previews da Vercel, os pendentes aparecem marcados.
- **Marcas parceiras:** lista em `src/content/marcas.ts`, silhuetas em `public/marcas/` (WebP com transparência; só o canal alfa é usado, a cor vem do tema). Originais em `public/logos/`.
- **Projetos:** painel em `/admin`, dados no Supabase (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`). A tabela, as regras de acesso e o espaço das imagens estão em `supabase/migrations/`. O cadastro público do Supabase fica fechado: conta nova só pelo painel dele.

## Pedidos e e-mails

O formulário de contato (`src/app/Conversa.tsx`) chama `enviarConversa` em `src/lib/actions/contato.ts`, que manda dois e-mails pelo [Resend](https://resend.com):

- **Aviso** para a MaIA, com o pedido completo. Responder já escreve para o cliente (`src/lib/email/aviso.ts`).
- **Confirmação** personalizada para quem preencheu, com sol ou lua conforme a hora em Goiás (`src/lib/email/confirmacao.ts`).

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `RESEND_API_KEY` | sim | Sem ela o site volta ao plano B: o visitante envia pelo próprio e-mail |
| `EMAIL_REMETENTE` | não | Padrão: `MaIA <contato@maiainteligencia.com.br>`. O domínio precisa estar verificado no Resend |
| `CONTATO_DESTINO` | não | Quem recebe o aviso. Padrão: `contato@maiainteligencia.com.br` |
| `SITE_URL` | fora da Vercel | Endereço público do site, usado nas imagens e links do e-mail |

As imagens dos e-mails ficam em `public/email/` e só aparecem para quem recebe depois que o site estiver publicado.

## Cobranças

Em `/admin/cobrancas` você cria a cobrança e o cliente paga em `/pagar/<código>`, uma página da MaIA com a Stripe por trás. A Stripe é o único registro: cada cobrança é um PaymentIntent com os dados em `metadata`, sem tabela no Supabase (`src/lib/cobranca/`).

- **Pix e boleto** saem pelo servidor e a página desenha o QR Code, o copia e cola e a linha digitável.
- **Cartão** usa campos da Stripe dentro das nossas molduras. O número nunca passa pelo nosso servidor.
- **Trocar de forma** cancela o Pix pendente antes de abrir outro. Boleto emitido não cancela: as outras formas voltam quando ele vence.
- **Recibo** ao cliente e aviso à MaIA saem quando a Stripe chama `/api/stripe`.

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | sim | Criar e consultar cobranças. Em desenvolvimento, use a de teste (`sk_test_`) |
| `STRIPE_PUBLISHABLE_KEY` | para cartão | Sem ela, o cartão não aparece na página |
| `STRIPE_WEBHOOK_SECRET` | para os e-mails | Segredo (`whsec_`) do webhook abaixo |
| `ADMIN_EMAILS` | sim | Quem pode cobrar, separado por vírgula. Estar logado no painel não basta |

No painel da Stripe, em Workbench > Webhooks, crie um destino do tipo snapshot para `https://<site>/api/stripe` com o evento `payment_intent.succeeded`.

### Agente (MCP)

Um agente de IA cria cobranças, manda o link e cancela pelo servidor MCP em `https://<site>/api/mcp` (HTTP, com `Authorization: Bearer <token>`). Ferramentas: `criar_cobranca`, `enviar_cobranca`, `cancelar_cobranca` e `consultar_cobranca`. As regras ficam em `src/lib/cobranca/agente.ts`:

- **Age sozinho** dentro dos limites: o link vale na hora, inclusive para cliente novo, e o e-mail sai se o agente pedir.
- **Espera uma pessoa liberar** em `/admin/cobrancas` só quando a soma do dia para o mesmo cliente passa de `MCP_VALOR_AUTOMATICO`. Até lá o link não mostra nada nem recebe pagamento.
- Nome e descrição não aceitam link, e-mail nem telefone. O e-mail do cliente não muda depois e só ele recebe, até 3 vezes por dia e 10 no total.
- Cancela só o que ele mesmo criou e ninguém pagou. Boleto emitido não cancela.
- Pedido igual em 24 horas devolve a cobrança que já existe.
- A MaIA recebe um aviso de cada cobrança criada ou cancelada. O de criação diz quando é a primeira para aquele e-mail. Listar, devolver e liberar só existem no painel e na Stripe.

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `MCP_TOKEN_HASH` | sim | SHA-256 do token do agente. Aceita mais de um, separado por vírgula. Sem ela o MCP não existe |
| `MCP_VALOR_AUTOMATICO` | não | Quanto sai sozinho por dia para o mesmo cliente, em reais e sem pontos. Padrão: o mesmo de `MCP_VALOR_MAXIMO`. Com `0`, tudo espera liberação |
| `MCP_VALOR_MAXIMO` | não | Teto por cobrança do agente. Padrão: `20000` |
| `MCP_POR_DIA` | não | Cobranças do agente por dia. Padrão: `20` |

Para trocar o token, gere outro, guarde a impressão em `MCP_TOKEN_HASH` e publique de novo. O antigo para na hora:

```bash
node -e "const c=require('crypto'),t='maia_'+c.randomBytes(32).toString('base64url');console.log(t);console.log(c.createHash('sha256').update(t).digest('hex'))"
```

## Marca

Regras em `AGENTS.md` e `.cursor/rules/maia-design.mdc`. Gravuras e wordmark em alta em `output/branding/`.
