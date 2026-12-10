# rugemtugem.dev

Site, blog e painel da Rugemtugem (Fábio Rugemtugem): desenvolvimento, automação, integração entre sistemas,
soluções em IA e gestão de projetos para empresas. Responda sempre em português do Brasil.

@AGENTS.md

## Regras que não se quebram

1. **Push no `main` é deploy em produção.** O servidor publica sozinho em cerca de 3 minutos. Só faça push
   quando o Fábio disser "pode subir" naquela conversa, para aquele trabalho. Um hook pede confirmação.
2. **Tela ou conteúdo novo só sobe depois de aprovado em localhost.** Termine, mostre onde ver e espere.
3. **Nada de segredo no repositório, que é público.** Tokens, senhas e chaves ficam em `.dados/` (fora do git)
   e nas variáveis do servidor. Não imprima segredo em conversa, registro ou commit. Músicas também ficam fora.
4. **Servidor e banco de produção só com autorização explícita na hora**, e com cópia de segurança antes de
   apagar qualquer coisa.
5. **Não invente número, cliente, depoimento nem resultado.** Sem fonte, sem número.
6. Commits com a identidade `rugemtugem <5911089+rugemtugem@users.noreply.github.com>`, sem assinatura do Claude:
   nada de `Co-Authored-By: Claude` no commit nem `Generated with Claude Code` em PR.

## Como rodar

```
npm run dev      # site e painel em http://localhost:3000 (Node 22)
npm test         # testes das regras (node --test), importam os .ts direto
npx tsc --noEmit -p tsconfig.json   # o build não confere tipos sozinho
npm run build    # confere que fecha antes de subir
```

Em localhost as APIs do Instagram, do LinkedIn e do Google são falsas (`node scripts/graph-falsa.mjs`,
porta 4010), então os números do painel local são de mentira de propósito. `node scripts/gerar-senha.mjs
--local` monta o `.env.local` e a senha local do painel.

## Mapa

| Pasta | O que tem |
|---|---|
| `app/` | Páginas públicas (home, `/blog`, `/casos`, `/servicos`, `/projetos`), `/r/<código>` (links curtos), `/s/<slug>` (link do story), `/a-marca` (guia de marca, noindex) |
| `app/admin/(painel)/` | Painel com menu lateral: Início, Agenda (entrada com um card por canal e uma página para cada: `/admin/agenda/blog`, `/instagram` e `/linkedin`; a pausa do Instagram fica na página dele), Métricas, Links, Indexação. Cada página chama `exigirAdmin()` |
| `app/api/cron/tique/` | Agendador, chamado a cada 5 minutos: publica blog, Instagram e LinkedIn e roda a rotina diária |
| `content/blog/`, `content/social/` | Post e roteiro com o mesmo nome de arquivo. Formato nos `LEIA-ME.md` de cada pasta |
| `lib/` | Regras por assunto (`instagram`, `linkedin`, `reels`, `social`, `metricas`, `seo`, `links`, `admin`). O que é regra pura fica em `regras.ts` e tem teste |
| `data/` | Casos e serviços |
| `tests/` | Um arquivo por assunto. Regra nova entra com teste |

## Como o site funciona

- **Posts** só aparecem depois de aprovados na Agenda, que fica no banco SQLite do servidor. No build esse banco
  não existe: página que lista posts (home, `/blog`, RSS, sitemap) é `force-dynamic` por isso.
- **Peças** (miniatura do blog, slides, story, cards do LinkedIn) são desenhadas pelo servidor a partir do
  roteiro. Reels é montado no navegador. Nada é desenhado à mão.
- **LinkedIn** recebe cards próprios em um PDF (post de documento). Imagens soltas viram grade e são cortadas.
- **Listas do painel** usam `lib/admin/lista.ts` (busca, filtro e página no endereço) e `tabela.tsx`
  (linha com sanfona). Siga o mesmo padrão em lista nova.
- **Sitemap e tela de Indexação** saem da mesma lista: `lib/seo/paginas.ts`. Página pública nova entra ali.

## Texto e visual

Use a skill `rugemtugem-marca` para escrever ou desenhar qualquer coisa da marca. O guia completo está em
`content/marca/guia-de-marca.html` (no ar em `/a-marca`). Em resumo:

- Zero travessão. Nada no molde "não é X, é Y". Sem "parceiro estratégico", "escalar", "potencializar".
- Empresa é "Rugemtugem", pessoa é "Fábio Rugemtugem". O apelido antigo não entra em peça nenhuma.
- Nenhum preço. Sobre clientes, só o que está nas páginas de `/casos`.
- Cores: vinho `#992A2B`, laranja `#EE6936` (só ação), destaque no escuro `#ff8a5b`, fundo `#1a202c`. Fonte Inter.
- Ícones da biblioteca Lucide, que o site já usa.

## Comandos do projeto

- `/subir`: confere, envia ao GitHub, espera o deploy e verifica a produção.
- `/conferir-producao`: verifica o site no ar sem mudar nada.
- `/nova-postagem`: cria o post do blog e o roteiro de uma postagem.
