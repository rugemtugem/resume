// Canais de publicação: escolha na aprovação, pausa do Instagram e resumo dos cards. Importa o TypeScript direto.
import { test } from "node:test";
import assert from "node:assert/strict";
import { canaisPedidos, pausaLigada, planoDeAprovacao, caixasDeAprovacao, pecaQueVale, situacaoNoCanal, ordenarPorSituacao, resumoDoCanal, impedimentoParaReligar } from "../lib/canais/regras.ts";
import { jaSaiuNaRede } from "../lib/admin/seguranca.ts";

const livre = { temPost: true, postRascunho: false, postNoAr: false, temLinkedin: true, instagramPausado: false, carrosselSaiu: null, linkedinSaiu: null };
const tudo = { blog: true, instagram: true, linkedin: true };
const fazer = (plano) => Object.fromEntries(Object.entries(plano).map(([canal, d]) => [canal, d.fazer]));

test("canais pedidos: só valem os três nomes conhecidos", () => {
  assert.deepEqual(canaisPedidos(["blog", "linkedin"]), { blog: true, instagram: false, linkedin: true });
  assert.deepEqual(canaisPedidos(["facebook", "INSTAGRAM", ""]), { blog: false, instagram: false, linkedin: false });
});

test("pausa do Instagram: começa ligada e só o valor 0 desliga", () => {
  assert.equal(pausaLigada(undefined), true, "banco sem a linha: pausado");
  assert.equal(pausaLigada(null), true);
  assert.equal(pausaLigada("1"), true);
  assert.equal(pausaLigada("qualquer coisa"), true, "valor estranho não libera o canal");
  assert.equal(pausaLigada("0"), false);
});

test("plano: sem nada no caminho, agenda exatamente os canais marcados", () => {
  assert.deepEqual(fazer(planoDeAprovacao(tudo, livre)), { blog: true, instagram: true, linkedin: true });
  assert.deepEqual(fazer(planoDeAprovacao({ blog: false, instagram: false, linkedin: true }, livre)), { blog: false, instagram: false, linkedin: true });
  assert.deepEqual(fazer(planoDeAprovacao({ blog: true, instagram: false, linkedin: false }, livre)), { blog: true, instagram: false, linkedin: false });
});

test("plano: aprovar de novo não reagenda o que já saiu na rede, com qualquer escolha de canais", () => {
  // O caso de 09/12/2026: o LinkedIn já tinha saído e o Instagram tinha dado erro. Aprovar de novo publicou o LinkedIn em dobro.
  const linkedinSaiu = jaSaiuNaRede([{ status: "publicado", publicado_em: "2026-12-09T15:00:03.000Z" }]);
  const carrosselSaiu = jaSaiuNaRede([{ status: "erro" }]);
  assert.equal(carrosselSaiu, null, "erro não é saída");
  const combinacoes = [tudo, { blog: false, instagram: true, linkedin: true }, { blog: false, instagram: false, linkedin: true }, { blog: true, instagram: false, linkedin: true }];
  for (const pedido of combinacoes) {
    const plano = planoDeAprovacao(pedido, { ...livre, linkedinSaiu, carrosselSaiu });
    assert.deepEqual(plano.linkedin, { fazer: false, motivo: "ja-saiu" }, JSON.stringify(pedido));
    assert.equal(plano.instagram.fazer, pedido.instagram, "o que não saiu segue podendo ser agendado");
  }
  // O mesmo vale para o carrossel, inclusive enquanto ele está saindo.
  for (const saiu of [jaSaiuNaRede([{ status: "publicado", publicado_em: "2026-12-09T15:00:03.000Z" }]), jaSaiuNaRede([{ status: "publicando" }])]) {
    for (const pedido of combinacoes.filter((p) => p.instagram)) {
      assert.deepEqual(planoDeAprovacao(pedido, { ...livre, carrosselSaiu: saiu }).instagram, { fazer: false, motivo: "ja-saiu" });
    }
    assert.equal(planoDeAprovacao(tudo, { ...livre, carrosselSaiu: saiu }).linkedin.fazer, true, "o LinkedIn que ainda não saiu não é segurado pelo carrossel");
  }
  // Com as duas redes já publicadas, só o blog pode andar.
  assert.deepEqual(fazer(planoDeAprovacao(tudo, { ...livre, carrosselSaiu: "antes", linkedinSaiu: "antes" })), { blog: true, instagram: false, linkedin: false });
});

test("plano: a trava do que já saiu vale mais que a pausa, e a pausa não segura os outros canais", () => {
  const pausado = { ...livre, instagramPausado: true };
  const plano = planoDeAprovacao(tudo, pausado);
  assert.deepEqual(plano.instagram, { fazer: false, motivo: "pausado" });
  assert.equal(plano.blog.fazer, true);
  assert.equal(plano.linkedin.fazer, true);
  assert.equal(planoDeAprovacao(tudo, { ...pausado, carrosselSaiu: "antes" }).instagram.motivo, "ja-saiu");
  assert.equal(planoDeAprovacao({ blog: false, instagram: true, linkedin: false }, { ...livre, instagramPausado: false }).instagram.fazer, true, "pausa desligada volta a agendar");
});

test("plano: o blog não é tocado quando já está no ar, é rascunho ou não existe", () => {
  assert.deepEqual(planoDeAprovacao(tudo, { ...livre, postNoAr: true }).blog, { fazer: false, motivo: "no-ar" });
  assert.deepEqual(planoDeAprovacao(tudo, { ...livre, postRascunho: true }).blog, { fazer: false, motivo: "rascunho" });
  assert.deepEqual(planoDeAprovacao(tudo, { ...livre, temPost: false }).blog, { fazer: false, motivo: "nao-existe" });
  assert.equal(planoDeAprovacao(tudo, { ...livre, postRascunho: true }).instagram.fazer, true, "o rascunho do blog não segura as redes");
  assert.deepEqual(planoDeAprovacao(tudo, { ...livre, temLinkedin: false }).linkedin, { fazer: false, motivo: "nao-existe" });
});

test("caixas: o padrão respeita o canal pausado e o que já saiu", () => {
  const nomes = (caixas) => caixas.map((c) => `${c.canal}:${c.marcada ? "marcada" : "vazia"}${c.travada ? ":travada" : ""}`);
  assert.deepEqual(nomes(caixasDeAprovacao(livre)), ["blog:marcada", "instagram:marcada", "linkedin:marcada"]);
  assert.deepEqual(nomes(caixasDeAprovacao({ ...livre, instagramPausado: true })), ["blog:marcada", "instagram:vazia:travada", "linkedin:marcada"]);
  assert.deepEqual(nomes(caixasDeAprovacao({ ...livre, linkedinSaiu: "antes", postNoAr: true })), ["blog:vazia:travada", "instagram:marcada", "linkedin:vazia:travada"]);
  assert.deepEqual(nomes(caixasDeAprovacao({ ...livre, temPost: false, temLinkedin: false })), ["instagram:marcada"], "sem post e sem seção linkedin, só o Instagram aparece");
  for (const caixa of caixasDeAprovacao({ ...livre, instagramPausado: true, linkedinSaiu: "antes" })) assert.equal(Boolean(caixa.nota), caixa.travada, "toda caixa travada explica o porquê");
  // O que a tela oferece marcado é o que o plano agenda.
  for (const estado of [livre, { ...livre, instagramPausado: true }, { ...livre, carrosselSaiu: "antes", linkedinSaiu: "agora" }, { ...livre, postNoAr: true, temLinkedin: false }]) {
    const marcadas = caixasDeAprovacao(estado).filter((c) => c.marcada).map((c) => c.canal);
    const plano = planoDeAprovacao(canaisPedidos(marcadas), estado);
    assert.deepEqual(Object.keys(plano).filter((canal) => plano[canal].fazer), marcadas);
  }
});

test("peça que vale: o erro aparece antes do agendado, e o publicado só se não houver outro", () => {
  const publicada = { status: "publicado", quando_utc: "2026-12-01T15:00:00.000Z", publicado_em: "2026-12-01T15:00:07.000Z" };
  const agendada = { status: "agendado", quando_utc: "2026-12-20T15:00:00.000Z" };
  const comErro = { status: "erro", quando_utc: "2026-12-09T15:00:00.000Z" };
  assert.equal(pecaQueVale([]), null);
  assert.deepEqual(pecaQueVale([publicada]), { status: "publicado", quando: "2026-12-01T15:00:07.000Z" });
  assert.deepEqual(pecaQueVale([publicada, agendada]), { status: "agendado", quando: "2026-12-20T15:00:00.000Z" });
  assert.equal(pecaQueVale([agendada, comErro, publicada]).status, "erro");
});

test("situação no canal: pendência, erro, aguardando, agendado e publicado, nessa ordem de prioridade", () => {
  const agendada = { status: "agendado", quando: "2026-12-20T15:00:00.000Z" };
  const publicada = { status: "publicado", quando: "2026-12-01T15:00:00.000Z" };
  const comErro = { status: "erro", quando: "2026-12-09T15:00:00.000Z" };
  assert.equal(situacaoNoCanal({ comPendencia: true, principal: agendada, pecas: [agendada] }), "pendencia");
  assert.equal(situacaoNoCanal({ comPendencia: false, principal: publicada, pecas: [publicada, comErro] }), "erro", "Reels com erro aparece mesmo com o carrossel no ar");
  assert.equal(situacaoNoCanal({ comPendencia: false, principal: null, pecas: [null, null] }), "aprovar");
  assert.equal(situacaoNoCanal({ comPendencia: false, principal: publicada, pecas: [publicada, agendada] }), "agendado");
  assert.equal(situacaoNoCanal({ comPendencia: false, principal: publicada, pecas: [publicada, null] }), "publicado");
});

test("ordem da lista: o que pede ação primeiro; agendados por ordem de saída", () => {
  const lista = ordenarPorSituacao([
    { id: "pub", situacao: "publicado", quando: "2026-12-01T12:00:00.000Z" },
    { id: "ag2", situacao: "agendado", quando: "2026-12-22T12:00:00.000Z" },
    { id: "erro", situacao: "erro", quando: "2026-12-09T12:00:00.000Z" },
    { id: "ag1", situacao: "agendado", quando: "2026-12-12T12:00:00.000Z" },
    { id: "sem-data", situacao: "aprovar", quando: "" },
    { id: "apr", situacao: "aprovar", quando: "2026-12-30T12:00:00.000Z" },
  ]);
  assert.deepEqual(lista.map((i) => i.id), ["erro", "apr", "sem-data", "ag1", "ag2", "pub"]);
});

test("resumo do card: próximo item, agendados, erros e vencidos", () => {
  const agora = Date.parse("2026-12-10T12:00:00.000Z");
  const fila = [
    { status: "agendado", quando_utc: "2026-12-12T15:00:00.000Z", titulo: "Depois" },
    { status: "agendado", quando_utc: "2026-12-11T15:00:00.000Z", titulo: "Próximo" },
    { status: "agendado", quando_utc: "2026-12-09T15:00:00.000Z", titulo: "Vencido" },
    { status: "erro", quando_utc: "2026-12-09T18:00:00.000Z", titulo: "Falhou" },
    { status: "publicado", quando_utc: "2026-12-01T15:00:00.000Z", titulo: "Saiu" },
  ];
  assert.deepEqual(resumoDoCanal(fila, agora), { proximo: "2026-12-09T15:00:00.000Z", tituloDoProximo: "Vencido", agendados: 3, comErro: 1, vencidos: 1 });
  assert.deepEqual(resumoDoCanal([], agora), { proximo: "", tituloDoProximo: "", agendados: 0, comErro: 0, vencidos: 0 });
});

test("religar o Instagram: não deixa com item vencido na fila", () => {
  const agora = Date.parse("2026-12-10T12:00:00.000Z");
  assert.equal(impedimentoParaReligar([{ status: "agendado", quando_utc: "2026-12-11T15:00:00.000Z" }, { status: "erro", quando_utc: "2026-12-09T15:00:00.000Z" }, { status: "publicado", quando_utc: "2026-12-01T15:00:00.000Z" }], agora), "", "futuro, erro e publicado não saem sozinhos");
  assert.match(impedimentoParaReligar([{ status: "agendado", quando_utc: "2026-12-09T15:00:00.000Z" }], agora), /Há 1 item agendado/);
  assert.match(impedimentoParaReligar([{ status: "agendado", quando_utc: "2026-12-09T15:00:00.000Z" }, { status: "agendado", quando_utc: "2026-12-10T12:00:00.000Z" }], agora), /Há 2 itens agendados/);
});
