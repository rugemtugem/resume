import test from "node:test";
import assert from "node:assert/strict";
import { soLinksNoAr } from "../lib/blog-links.ts";

test("blog: link para post que ainda não está no ar vira texto", () => {
  const noAr = new Set(["ja-saiu"]);
  const html = '<p>Veja <a href="/blog/ja-saiu">o que já saiu</a>, <a href="/blog/ainda-nao">o que <strong>vem</strong></a>, <a href="/blog/ainda-nao#parte">a parte</a>, <a href="/servicos">serviços</a> e <a href="https://exemplo.com/blog/x" target="_blank" rel="noopener noreferrer">fora</a>.</p>';
  assert.equal(
    soLinksNoAr(html, noAr),
    '<p>Veja <a href="/blog/ja-saiu">o que já saiu</a>, o que <strong>vem</strong>, a parte, <a href="/servicos">serviços</a> e <a href="https://exemplo.com/blog/x" target="_blank" rel="noopener noreferrer">fora</a>.</p>',
  );
  // O índice do blog e o RSS não são posts: ficam como estão.
  assert.equal(soLinksNoAr('<a href="/blog">blog</a>', noAr), '<a href="/blog">blog</a>');
});
