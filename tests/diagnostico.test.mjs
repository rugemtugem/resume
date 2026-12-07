import test from "node:test";
import assert from "node:assert/strict";
import { PERGUNTAS, LEITURA, montarResultado, mensagemDoDiagnostico, respondidas } from "../lib/diagnostico/regras.ts";
import { pixelPodeCarregar } from "../lib/meta-pixel-regras.ts";
import { linkWhatsApp, WHATSAPP_NUMERO } from "../lib/contato.ts";

const tudoRuim = { processo: "lead-sem-resposta", "follow-up": "memoria", tecnologia: "manual", dados: "nao" };
const tudoBom = { processo: "renovacao", "follow-up": "cadencia", tecnologia: "ligados", dados: "sim" };

test("diagnóstico: são 4 perguntas, uma por área, e toda área tem leitura", () => {
  assert.equal(PERGUNTAS.length, 4);
  assert.deepEqual(PERGUNTAS.map((p) => p.id), ["processo", "follow-up", "tecnologia", "dados"]);
  for (const p of PERGUNTAS) {
    assert.ok(LEITURA[p.id], p.id);
    assert.equal(new Set(p.opcoes.map((o) => o.id)).size, p.opcoes.length, `opção repetida em ${p.id}`);
  }
});

test("diagnóstico: resultado só fica completo com as 4 respostas", () => {
  assert.equal(respondidas({}), 0);
  assert.equal(montarResultado({ processo: "nao-sei" }).completo, false);
  // Resposta que não existe não conta.
  assert.equal(respondidas({ ...tudoRuim, dados: "inventada" }), 3);
  assert.equal(montarResultado(tudoRuim).completo, true);
});

test("diagnóstico: mostra no máximo 2 prioridades, pela gravidade e, no empate, pela ordem das perguntas", () => {
  assert.deepEqual(montarResultado(tudoRuim).prioridades, ["processo", "follow-up"]);
  assert.deepEqual(montarResultado({ ...tudoBom, dados: "nao", tecnologia: "parte" }).prioridades, ["dados", "processo"]);
  assert.deepEqual(montarResultado({ processo: "renovacao", "follow-up": "cadencia", tecnologia: "ligados", dados: "sim" }).prioridades, ["processo"]);
  assert.deepEqual(montarResultado({ ...tudoBom, processo: undefined }).prioridades, []);
});

test("diagnóstico: a mensagem do WhatsApp leva as respostas e o pedido do diagnóstico", () => {
  const msg = mensagemDoDiagnostico(tudoRuim);
  assert.match(msg, /^Oi, Fábio!/);
  assert.match(msg, /1\. Onde o cliente mais se perde hoje\? O lead pede informação/);
  assert.match(msg, /4\. .*Não sei/);
  assert.match(msg, /o caminho do cliente e o retorno a quem não fechou/);
  assert.match(msg, /diagnóstico gratuito de 30 minutos\.$/);
  assert.doesNotMatch(msg, /[—–]/);
  assert.match(mensagemDoDiagnostico({}), /\(sem resposta\)/);
  const link = linkWhatsApp(msg);
  assert.ok(link.startsWith(`https://wa.me/${WHATSAPP_NUMERO}?text=`));
  assert.equal(decodeURIComponent(link.split("?text=")[1]), msg);
});

test("pixel da Meta: só com ID, com aceite e fora do painel", () => {
  assert.equal(pixelPodeCarregar("", "aceito", "/diagnostico"), false);
  assert.equal(pixelPodeCarregar("abc", "aceito", "/diagnostico"), false);
  assert.equal(pixelPodeCarregar("123456789012345", null, "/diagnostico"), false);
  assert.equal(pixelPodeCarregar("123456789012345", "recusado", "/diagnostico"), false);
  assert.equal(pixelPodeCarregar("123456789012345", "aceito", "/admin/agenda"), false);
  assert.equal(pixelPodeCarregar("123456789012345", "aceito", "/diagnostico"), true);
});
