---
name: nova-postagem
description: Cria uma postagem completa do rugemtugem.dev - o post do blog e o roteiro com carrossel, legenda, LinkedIn e Reels - seguindo o formato e as regras de texto da marca. Use quando o Fábio pedir post, conteúdo, carrossel ou Reels novo, ou digitar /nova-postagem com o tema.
---

# Nova postagem

Uma postagem são dois arquivos com o mesmo nome: `content/blog/<nome>.md` e `content/social/<nome>.md`.
`<nome>` usa minúsculas, números e hífen. Um roteiro sem post do blog também vale.

## Antes de escrever

1. Carregue a skill `rugemtugem-marca` (tom de voz e regras de texto).
2. Leia `content/blog/LEIA-ME.md` e `content/social/LEIA-ME.md` (formato exato).
3. Abra um par recente como modelo, por exemplo `por-que-projeto-de-sistema-atrasa`.
4. Se o tema não veio no pedido, pergunte. Diga em qual frente ele cai: desenvolvimento, automação,
   integração, soluções em IA ou gestão de projetos, e em qual linha: "Para empresas" ou "Dicas de IA".

## Ao escrever

- Primeira pessoa, frase curta, uma cena da operação para abrir. O post termina nas perguntas frequentes.
- Zero travessão. Nada no molde "não é X, é Y". Nenhum preço. Nenhum número sem fonte.
- Sobre clientes, só o que está em `/casos`. Sobre ferramenta de terceiro e lei, só o que é certo.
- Se o título promete uma contagem ("cinco informações"), os slides e o Reels mostram todos os itens.
  Lista com mais de 4 itens vai em dois slides `pontos`, o segundo com `inicio:`.
- O convite final é o diagnóstico gratuito de 30 minutos.
- Marque à parte toda frase que afirma algo em nome do Fábio, para ele confirmar.

## Conferir

```
npm test
```

Com `npm run dev` rodando, veja o post em `/admin/agenda` e o roteiro em `/admin/instagram` (a linha abre com
slides, Reels, story e a prévia do LinkedIn). Gere o Reels uma vez para ver se alguma cena estoura a tela.

## Entregar

Mostre os títulos, onde ver em localhost e a lista de afirmações a confirmar. Não faça push: postagem nova só
sobe depois de o Fábio aprovar, e a data de publicação é ele quem escolhe no painel.
