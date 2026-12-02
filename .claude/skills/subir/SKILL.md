---
name: subir
description: Sobe o rugemtugem.dev para produção - confere tipos, testes e build, envia o main ao GitHub (que é o deploy), espera a versão nova entrar no ar e verifica o site. Use só quando o Fábio disser "pode subir" ou digitar /subir.
---

# Subir para produção

Push no `main` é deploy. Rode este fluxo só com o "pode subir" do Fábio para o trabalho em questão. Se ele
ainda não viu a mudança em localhost e ela é tela ou conteúdo novo, pare e mostre primeiro.

## 1. Conferir antes

Na pasta `site/`, pare no primeiro que falhar e mostre a saída:

```
git status -sb                       # precisa estar no main; diga quantos commits estão à frente
npx tsc --noEmit -p tsconfig.json
npm test
npm run build
```

Olhe o que vai subir (`git diff --stat origin/main HEAD`) e confirme que não há segredo, música nem arquivo de
`.dados/`. Mudança sem commit não sobe: commite antes, com a identidade do repositório, ou avise.

## 2. Enviar

```
git push origin main
```

O hook do projeto pede confirmação. Se o push for negado, não contorne: diga o que faltou e pare.

## 3. Esperar a versão nova

Não use tempo fixo. Espere por um sinal da própria mudança (uma página nova respondendo, um texto novo no
HTML), em laço `until ... ; do sleep 15; done` com limite de 10 minutos. Sem sinal próprio, compare o
cabeçalho `etag` da home antes e depois.

## 4. Verificar a produção

Siga a skill `conferir-producao`. No mínimo: home, `/blog`, `/casos`, `/servicos`, `/sitemap.xml` com todos os
posts, um link curto `/r/casos` e a página que mudou.

## 5. Relatar

Diga o que subiu, o que foi conferido em produção e o que não foi (por exemplo, telas do painel que você não
abriu logado). Se algo quebrou, diga primeiro.
