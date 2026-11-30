import test from "node:test";
import assert from "node:assert/strict";
import { lerInspecao, linkDaInspecao, situacaoDaPagina } from "../lib/seo/regras.ts";

const ok = { verdict: "PASS", coverageState: "Enviada e indexada", robotsTxtState: "ALLOWED", indexingState: "INDEXING_ALLOWED", pageFetchState: "SUCCESSFUL", lastCrawlTime: "2026-11-30T06:18:27Z", googleCanonical: "https://rugemtugem.dev/", userCanonical: "https://rugemtugem.dev" };
const de = (r) => lerInspecao({ inspectionResult: { indexStatusResult: r } });

test("indexação: lê a resposta do Google e classifica a página", () => {
  const boa = de(ok);
  assert.equal(boa.cobertura, "Enviada e indexada");
  assert.equal(boa.rastreadaEm, "2026-11-30T06:18:27Z");
  // A barra no fim não conta como endereço diferente.
  assert.deepEqual(situacaoDaPagina(boa), { grupo: "indexada", avisos: [] });
  assert.equal(situacaoDaPagina(de({ ...ok, verdict: "NEUTRAL", coverageState: "Rastreada, mas não indexada no momento" })).grupo, "fora");
  assert.equal(situacaoDaPagina(de({ verdict: "NEUTRAL", coverageState: "O Google não conhece este URL" })).grupo, "desconhecida");
  assert.equal(situacaoDaPagina(de({ ...ok, verdict: "NEUTRAL", robotsTxtState: "DISALLOWED" })).grupo, "bloqueada");
  assert.equal(situacaoDaPagina(de({ ...ok, verdict: "NEUTRAL", indexingState: "BLOCKED_BY_META_TAG" })).grupo, "bloqueada");
  assert.equal(situacaoDaPagina(null).grupo, "sem-dados");
  assert.equal(situacaoDaPagina(lerInspecao({})).grupo, "sem-dados");
  assert.deepEqual(situacaoDaPagina(null, "cota esgotada"), { grupo: "erro", avisos: ["cota esgotada"] });
});

test("indexação: avisa quando o Google escolhe outro endereço ou não consegue abrir a página", () => {
  const outra = situacaoDaPagina(de({ ...ok, googleCanonical: "https://rugemtugem.dev/blog" }));
  assert.equal(outra.grupo, "indexada");
  assert.match(outra.avisos[0], /outro endereço/);
  assert.match(situacaoDaPagina(de({ ...ok, verdict: "FAIL", pageFetchState: "SOFT_404" })).avisos[0], /SOFT_404/);
  assert.equal(linkDaInspecao("sc-domain:rugemtugem.dev", "https://rugemtugem.dev/blog"), "https://search.google.com/search-console/inspect?resource_id=sc-domain%3Arugemtugem.dev&id=https%3A%2F%2Frugemtugem.dev%2Fblog");
});
