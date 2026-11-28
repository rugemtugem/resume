import test from "node:test";
import assert from "node:assert/strict";
import { LINKS_INICIAIS, codigoValido, destinoValido, enderecoFinal, limparCodigo, problemasDoLink } from "../lib/links/regras.ts";

test("link curto: código limpo e válido", () => {
  assert.equal(limparCodigo("Bio: Diagnóstico Gratuito!"), "bio-diagnostico-gratuito");
  for (const bom of ["diagnostico", "a", "post-2", "x1"]) assert.ok(codigoValido(bom), bom);
  for (const ruim of ["", "-a", "a-", "Com Espaço", "admin", "api", "a/b", "ç", "a".repeat(41)]) assert.equal(codigoValido(ruim), false, ruim);
});

test("link curto: o destino é sempre uma página do próprio site", () => {
  for (const bom of ["/", "/casos", "/#contact", "/blog/o-que-automatizar-primeiro", "/servicos?x=1#topo"]) assert.ok(destinoValido(bom), bom);
  for (const ruim of ["", "casos", "//evil.com", "https://evil.com", "/\\evil.com", "/a//b", "/admin", "/admin/links", "/api/contact", "/r/outro", "javascript:alert(1)", "/a b", "/" + "a".repeat(301)]) {
    assert.equal(destinoValido(ruim), false, ruim);
  }
});

test("link curto: os utm entram antes da âncora e trocam os que já existiam", () => {
  const base = { utm_source: "instagram", utm_medium: "bio", utm_campaign: "diagnostico" };
  assert.equal(enderecoFinal({ destino: "/#contact", ...base }), "/?utm_source=instagram&utm_medium=bio&utm_campaign=diagnostico#contact");
  assert.equal(enderecoFinal({ destino: "/casos", ...base }), "/casos?utm_source=instagram&utm_medium=bio&utm_campaign=diagnostico");
  assert.equal(enderecoFinal({ destino: "/blog?pagina=2&utm_source=velho", ...base }), "/blog?pagina=2&utm_source=instagram&utm_medium=bio&utm_campaign=diagnostico");
  assert.equal(enderecoFinal({ destino: "/servicos", utm_source: "", utm_medium: "", utm_campaign: "" }), "/servicos");
});

test("link curto: aponta cada problema, e os links iniciais passam", () => {
  const ruim = problemasDoLink({ codigo: "Meu Link", titulo: "", destino: "https://fora.com", utm_source: "", utm_medium: "Bio!", utm_campaign: "x" });
  assert.equal(ruim.length, 5);
  for (const l of LINKS_INICIAIS) assert.deepEqual(problemasDoLink(l), [], l.codigo);
  assert.equal(new Set(LINKS_INICIAIS.map((l) => l.codigo)).size, LINKS_INICIAIS.length);
});
