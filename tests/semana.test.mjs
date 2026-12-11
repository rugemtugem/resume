import test from "node:test";
import assert from "node:assert/strict";
import {
    AMOSTRA_MINIMA,
    analisarSemana,
    classificarPeca,
    ehHoraDoRelatorioDomingo,
    formatarRelatorioEmail,
    montarKpi,
    semanaDeInicio,
    semanaFechada,
} from "../lib/metricas/semana-regras.ts";

test("semanaFechada fecha domingo a sábado anteriores no horário de Brasília", () => {
    // Domingo 13/12/2026 às 08:00 BRT (11:00 UTC) fecha 06/12 a 12/12
    const dom = semanaFechada(new Date("2026-12-13T11:00:00.000Z"));
    assert.deepEqual(dom, {
        ini: "2026-12-06",
        fim: "2026-12-12",
        antIni: "2026-11-29",
        antFim: "2026-12-05",
    });

    // Sexta 11/12/2026 às 14:00 BRT fecha 29/11 a 05/12
    const sex = semanaFechada(new Date("2026-12-11T17:00:00.000Z"));
    assert.deepEqual(sex, {
        ini: "2026-11-29",
        fim: "2026-12-05",
        antIni: "2026-11-22",
        antFim: "2026-11-28",
    });

    // Sábado 12/12/2026 às 23:30 BRT (domingo 02:30 UTC) ainda é sábado no Brasil
    const sabNoite = semanaFechada(new Date("2026-12-13T02:30:00.000Z"));
    assert.equal(sabNoite.ini, "2026-11-29");
    assert.equal(sabNoite.fim, "2026-12-05");
});

test("semanaDeInicio valida formato e datas impossíveis", () => {
    assert.deepEqual(semanaDeInicio("2026-12-06"), {
        ini: "2026-12-06",
        fim: "2026-12-12",
        antIni: "2026-11-29",
        antFim: "2026-12-05",
    });
    assert.equal(semanaDeInicio("2026-02-31"), null);
    assert.equal(semanaDeInicio("12/06/2026"), null);
    assert.equal(semanaDeInicio(""), null);
});

test("ehHoraDoRelatorioDomingo só libera no domingo a partir das 08:00 BRT", () => {
    // Domingo 13/12/2026 07:59 BRT (10:59 UTC)
    assert.equal(ehHoraDoRelatorioDomingo(new Date("2026-12-13T10:59:00.000Z")), false);
    // Domingo 13/12/2026 08:00 BRT (11:00 UTC)
    assert.equal(ehHoraDoRelatorioDomingo(new Date("2026-12-13T11:00:00.000Z")), true);
    // Sábado 12/12/2026 10:00 BRT (13:00 UTC)
    assert.equal(ehHoraDoRelatorioDomingo(new Date("2026-12-12T13:00:00.000Z")), false);
    // Segunda 14/12/2026 09:00 BRT (12:00 UTC)
    assert.equal(ehHoraDoRelatorioDomingo(new Date("2026-12-14T12:00:00.000Z")), false);
});

test("classificarPeca respeita amostra mínima e régua de Reels do Calcula", () => {
    const base = {
        canal: "instagram",
        tipo: "reels",
        slug: "teste",
        titulo: "Teste",
        publicado: "2026-12-10T15:00:00.000Z",
        alcance: 80,
        views: 99,
        salvos: 10,
        compart: 5,
        assistido_s: 8,
        cliques: 2,
    };

    const baixa = classificarPeca(base, 200);
    assert.equal(baixa.veredito, "amostra_baixa");
    assert.equal(baixa.amostra_ok, false);

    const reelsBom = classificarPeca({ ...base, alcance: AMOSTRA_MINIMA, assistido_s: 5.2 }, 200);
    assert.equal(reelsBom.veredito, "acima");
    assert.equal(reelsBom.amostra_ok, true);

    const reelsFraco = classificarPeca({ ...base, alcance: 300, assistido_s: 2.4 }, 200);
    assert.equal(reelsFraco.veredito, "abaixo");
    assert.equal(reelsFraco.amostra_ok, true);

    const carrosselAcima = classificarPeca({ ...base, tipo: "carrossel", alcance: 300, assistido_s: null, salvos: 2, compart: 0 }, 200);
    assert.equal(carrosselAcima.veredito, "acima");

    const carrosselAbaixo = classificarPeca({ ...base, tipo: "carrossel", alcance: 110, assistido_s: null, salvos: 0, compart: 0 }, 200);
    assert.equal(carrosselAbaixo.veredito, "abaixo");
});

test("analisarSemana não tira regra com amostra baixa e gera acertos/falhas/acoes", () => {
    const kpis = [
        montarKpi("contatos", "Pedidos de contato", 6, 4, 2),
        montarKpi("visitas_blog", "Leituras do blog", 60, 100, null),
        montarKpi("sessoes_ga4", "Visitas (GA4)", 0, 0, null, "GA4 não configurado"),
    ];

    const soBaixa = analisarSemana(
        kpis,
        [
            {
                canal: "instagram",
                tipo: "reels",
                slug: "experimento-1",
                titulo: "Experimento 1",
                publicado: "2026-12-08T15:00:00.000Z",
                alcance: 45,
                views: 60,
                salvos: 0,
                compart: 0,
                assistido_s: 1.5,
                cliques: 0,
            },
        ],
        [{ quando: "2026-12-15T12:00:00.000Z", o_que: "Blog · proximo-post" }],
    );

    assert.equal(soBaixa.pecas[0].veredito, "amostra_baixa");
    assert.ok(soBaixa.acertos.some((a) => a.includes("Pedidos de contato")));
    assert.ok(soBaixa.falhas.some((f) => f.includes("Leituras do blog")));
    assert.ok(!soBaixa.falhas.some((f) => f.includes("experimento-1")));
    assert.ok(soBaixa.acoes.some((a) => a.includes("sem mudar regra ainda")));
    assert.ok(soBaixa.acoes.some((a) => a.includes("esperando aprovação")));
});

test("formatarRelatorioEmail escapa HTML e nunca usa travessão", () => {
    const rel = {
        versao: 1,
        projeto: "rugemtugem",
        gerado_em: "2026-12-13T11:00:00.000Z",
        semana: { ini: "2026-12-06", fim: "2026-12-12" },
        kpis: [
            montarKpi("contatos", "Pedidos <script>", 3, 2, 2),
            montarKpi("sessoes_ga4", "Visitas (GA4)", 0, 0, null, "GA4 indisponível"),
        ],
        pecas: [],
        acertos: ["Pedidos <script>: subiu 50% (2 para 3)."],
        falhas: ["Nenhuma peça publicada na semana fechada."],
        acoes: ["Revisar a Agenda."],
        pendente_aprovacao: [],
    };

    const email = formatarRelatorioEmail(rel);
    assert.ok(email.assunto.includes("06/12 a 12/12"));
    assert.ok(!email.assunto.includes("—") && !email.assunto.includes("–"));
    assert.ok(!email.texto.includes("—") && !email.texto.includes("–"));
    assert.ok(!email.html.includes("—") && !email.html.includes("–"));
    assert.ok(!email.html.includes("<script>"));
    assert.ok(email.html.includes("&lt;script&gt;"));
});
