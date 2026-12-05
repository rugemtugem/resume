import test from "node:test";
import assert from "node:assert/strict";
import { TERMOS_DO_ALERTA, estadoValido, paraVagaDoAlerta, vagaAderente } from "../lib/crm/regras.ts";

const agora = Date.parse("2026-12-05T12:00:00Z");
const base = { public_slug: "especialista-em-ia-e-automacao-x", title: "Especialista em IA e Automação", company: "X", location: "São Paulo, São Paulo, Brazil", countries: ["br"], metros: ["São Paulo (BR)"], posted_at: "2026-12-04T20:00:00Z", closed_at: null };

test("alerta: vaga da busca na Grande SP, recente e no cargo certo entra", () => {
  assert.ok(vagaAderente(base, agora));
  assert.ok(vagaAderente({ ...base, location: "Barueri, São Paulo, Brazil", metros: [] }, agora));
  assert.ok(vagaAderente({ ...base, location: "Remote, LatAm", metros: [] }, agora));
  assert.ok(vagaAderente({ ...base, location: "Brazil", metros: [] }, agora));
  assert.ok(vagaAderente({ ...base, title: "Analista de RevOps Sr HubSpot" }, agora));
});

test("alerta: fica fora o que não serve", () => {
  assert.equal(vagaAderente({ ...base, posted_at: "2026-11-30T00:00:00Z" }, agora), false, "antiga");
  assert.equal(vagaAderente({ ...base, closed_at: "2026-12-05T00:00:00Z" }, agora), false, "fechada");
  assert.equal(vagaAderente({ ...base, countries: ["pt"] }, agora), false, "fora do Brasil");
  assert.equal(vagaAderente({ ...base, location: "Fortaleza, Brazil", metros: ["Fortaleza (BR)"] }, agora), false, "outra cidade");
  for (const t of ["Analista de Automação e IA Júnior", "Estágio em Automação", "RevOps Intern", "Designer de Automação", "Analista Financeiro"]) assert.equal(vagaAderente({ ...base, title: t }, agora), false, t);
  assert.equal(vagaAderente({ ...base, public_slug: undefined }, agora), false, "sem identificador");
});

test("alerta: guarda o link da página da vaga e marca anúncio em inglês", () => {
  const v = paraVagaDoAlerta({ ...base, enrichment: { posting_language: "en" } });
  assert.equal(v.link, "https://freehire.me/jobs/especialista-em-ia-e-automacao-x");
  assert.equal(v.publicada_em, "2026-12-04");
  assert.equal(v.ingles, true);
  assert.ok(TERMOS_DO_ALERTA.length > 0 && TERMOS_DO_ALERTA.every((t) => t.trim() === t && t.length > 1));
});

test("crm: só aceita o estado no formato que a página grava", () => {
  assert.ok(estadoValido({ oportunidades: [{ id: "a1", empresa: "X" }], atividades: [] }));
  assert.ok(estadoValido({ oportunidades: [], atividades: [] }));
  for (const ruim of [null, "x", {}, { oportunidades: [] }, { oportunidades: [{}], atividades: [] }, { oportunidades: [{ id: 1 }], atividades: [] }]) assert.equal(estadoValido(ruim), false, JSON.stringify(ruim));
});
