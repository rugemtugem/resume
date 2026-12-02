---
name: conferir-producao
description: Verifica o rugemtugem.dev no ar sem alterar nada - páginas principais, sitemap, blog, RSS, links curtos, cabeçalhos de indexação e erros de console. Use depois de um deploy, quando o Fábio perguntar se o site está bem ou digitar /conferir-producao.
---

# Conferir a produção

Só leitura. Não entre no painel a menos que a pergunta seja sobre ele, e nunca clique em aprovar, cancelar,
apagar ou publicar.

## O que conferir

Use `curl` com User-Agent de navegador. Para links curtos use um User-Agent com "bot", que não conta clique.

1. **Páginas:** `/`, `/blog`, `/casos`, `/servicos`, `/projetos`, `/privacidade` respondem 200.
2. **Posts:** o número de posts em `/blog` e de itens em `/blog/rss.xml` bate com os aprovados na Agenda.
3. **Sitemap:** `/sitemap.xml` lista todas as páginas, com os posts; `/robots.txt` aponta para ele.
4. **Links curtos:** `/r/casos` devolve 302 para `/casos` com os utm; código inexistente leva para `/`.
5. **Painel fechado:** `/admin` sem login devolve 307 para o login. `/a-marca` tem `x-robots-tag: noindex`.
6. **Página 404:** endereço inventado devolve 404 com links de volta.
7. **Console:** abra home, `/blog`, um post e `/casos` no Chrome headless e junte erros e pedidos que falham.
8. **Compartilhamento:** a home tem `og:image` leve (menos de 300 KB) em 1200 x 630.

## Relato

Uma linha por item, com o que passou e o que falhou. Diga o que não foi verificado. Falha vem primeiro.
