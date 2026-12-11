import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { registroDoAgendador, ultimoBatimento } from "@/lib/agenda";
import { lerRelatorioSemana } from "@/lib/metricas/semana";

export const dynamic = "force-dynamic";

function autorizado(request: Request): boolean {
    const segredo = process.env.ORQUESTRADOR_READ_TOKEN || "";
    const recebido = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (segredo.length < 16 || !recebido) return false;
    const resumo = (texto: string) => createHash("sha256").update(texto).digest();
    return timingSafeEqual(resumo(recebido), resumo(segredo));
}

/**
 * Sinal de vida somente leitura do agendador (/api/cron/tique) e do último relatório semanal.
 * Protegido pelo mesmo ORQUESTRADOR_READ_TOKEN usado em /api/orquestrador/semana.
 */
export async function GET(request: Request) {
    if (!autorizado(request)) {
        return NextResponse.json({ ok: false, erro: "Não autorizado." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }

    const ultimo = ultimoBatimento();
    const ultimos = registroDoAgendador(5);
    const relatorio = lerRelatorioSemana();

    return NextResponse.json(
        {
            versao: 1,
            servico: "rugemtugem-tique",
            ciclo_min: 5,
            ultimo_em: ultimo?.em ?? null,
            mensagem: ultimo?.linha ?? null,
            ultimos,
            relatorio_semana: relatorio
                ? {
                      semana_ini: relatorio.semana_ini,
                      semana_fim: relatorio.semana_fim,
                      gerado_em: relatorio.gerado_em,
                      enviado_em: relatorio.enviado_em,
                  }
                : null,
        },
        { headers: { "Cache-Control": "no-store" } },
    );
}
