import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { gerarRelatorioSemana, lerRelatorioSemana } from "@/lib/metricas/semana";
import { semanaDeInicio } from "@/lib/metricas/semana-regras";

export const dynamic = "force-dynamic";

function autorizado(request: Request): boolean {
    const segredo = process.env.ORQUESTRADOR_READ_TOKEN || "";
    const recebido = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (segredo.length < 16 || !recebido) return false;
    const resumo = (texto: string) => createHash("sha256").update(texto).digest();
    return timingSafeEqual(resumo(recebido), resumo(segredo));
}

/**
 * Endpoint somente leitura para o orquestrador puxar o relatório semanal no contrato v1.
 * Aceita ?ini=AAAA-MM-DD opcional; sem parâmetro, entrega a semana mais recente (ou gera se ainda não existir).
 */
export async function GET(request: Request) {
    if (!autorizado(request)) {
        return NextResponse.json({ ok: false, erro: "Não autorizado." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }

    const { searchParams } = new URL(request.url);
    const ini = searchParams.get("ini")?.trim() || undefined;
    if (ini && !semanaDeInicio(ini)) {
        return NextResponse.json({ ok: false, erro: "Parâmetro ini inválido. Use AAAA-MM-DD." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    try {
        const salvo = lerRelatorioSemana(ini);
        const dados = salvo?.dados ?? (await gerarRelatorioSemana({ ini, salvar: true }));
        return NextResponse.json(dados, { headers: { "Cache-Control": "no-store" } });
    } catch (erro) {
        console.error("API orquestrador/semana:", erro instanceof Error ? erro.message : erro);
        return NextResponse.json({ ok: false, erro: "Não foi possível montar o relatório semanal." }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }
}
