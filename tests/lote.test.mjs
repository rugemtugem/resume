import test from "node:test";
import assert from "node:assert/strict";
import { NIVEL_VETO_ATIVO, selecionarPostsSemana } from "../lib/canais/lote.ts";

test("nível 2 (veto automático) começa desligado por padrão", () => {
    assert.equal(NIVEL_VETO_ATIVO, false);
});

test("selecionarPostsSemana pega apenas posts prontos, pendentes e com data futura nos próximos 7 dias", () => {
    const agora = Date.parse("2026-12-11T15:00:00.000Z");
    const posts = [
        { slug: "passado", titulo: "Passado", rascunho: false, publicadoEm: "2026-12-10T12:00:00.000Z" },
        { slug: "rascunho", titulo: "Rascunho", rascunho: true, publicadoEm: "2026-12-13T12:00:00.000Z" },
        { slug: "ja-aprovado", titulo: "Já aprovado", rascunho: false, publicadoEm: "2026-12-14T12:00:00.000Z" },
        { slug: "valido-2", titulo: "Válido 2", rascunho: false, publicadoEm: "2026-12-16T12:00:00.000Z" },
        { slug: "valido-1", titulo: "Válido 1", rascunho: false, publicadoEm: "2026-12-13T12:00:00.000Z" },
        { slug: "distante", titulo: "Distante", rascunho: false, publicadoEm: "2026-12-25T12:00:00.000Z" },
    ];
    const agenda = {
        "ja-aprovado": { status: "aprovado" },
    };

    const escolhidos = selecionarPostsSemana(posts, agenda, agora, 7);
    assert.deepEqual(
        escolhidos.map((p) => p.slug),
        ["valido-1", "valido-2"],
    );
});
