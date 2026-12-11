/**
 * Regras puras do relatório semanal de domingo do rugemtugem.dev (contrato comum v1 do orquestrador).
 * Sem banco nem rede, para travar todas as decisões em teste unitário.
 */

const diaCurto = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
const inteiro = (n: number) => Math.round(n).toLocaleString("pt-BR");
function variacao(atual: number, anterior: number): number | null {
    if (anterior <= 0) return null;
    return Math.round(((atual - anterior) / anterior) * 100);
}

export interface SemanaFechada {
    /** Domingo que abre a semana fechada (AAAA-MM-DD, Brasília). */
    ini: string;
    /** Sábado que fecha a semana (AAAA-MM-DD, Brasília). */
    fim: string;
    antIni: string;
    antFim: string;
}

export interface KpiSemana {
    id: string;
    nome: string;
    atual: number;
    anterior: number;
    variacao: number | null;
    meta: number | null;
    indisponivel?: string;
}

export type VereditoPeca = "acima" | "normal" | "abaixo" | "amostra_baixa";

export interface PecaEntrada {
    canal: "instagram" | "linkedin" | "blog";
    tipo: string;
    slug: string;
    titulo: string;
    publicado: string;
    alcance: number;
    views: number;
    salvos: number;
    compart: number;
    assistido_s: number | null;
    cliques: number;
}

export interface PecaSemana extends PecaEntrada {
    veredito: VereditoPeca;
    amostra_ok: boolean;
}

export interface PendenciaAprovacao {
    quando: string;
    o_que: string;
}

export interface RelatorioSemana {
    versao: 1;
    projeto: "rugemtugem";
    gerado_em: string;
    semana: { ini: string; fim: string };
    kpis: KpiSemana[];
    pecas: PecaSemana[];
    acertos: string[];
    falhas: string[];
    acoes: string[];
    pendente_aprovacao: PendenciaAprovacao[];
}

const DIA_MS = 86400e3;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const AMOSTRA_MINIMA = 100;
export const REELS_BOM_S = 5;
export const REELS_RUIM_S = 3;

/**
 * Última semana completa (domingo a sábado) no horário de Brasília.
 * No domingo 08:00, o último sábado completo foi ontem. De segunda a sábado, é o sábado anterior.
 */
export function semanaFechada(agora = new Date()): SemanaFechada {
    const diaHoje = iso(agora.getTime() - 3 * 3600e3);
    const hojeMs = Date.parse(`${diaHoje}T00:00:00Z`);
    const dow = new Date(hojeMs).getUTCDay(); // 0 = domingo, 6 = sábado
    const voltarAteSabado = dow === 0 ? 1 : dow + 1;
    const fimMs = hojeMs - voltarAteSabado * DIA_MS;
    const iniMs = fimMs - 6 * DIA_MS;
    return {
        ini: iso(iniMs),
        fim: iso(fimMs),
        antIni: iso(iniMs - 7 * DIA_MS),
        antFim: iso(iniMs - DIA_MS),
    };
}

/** Constrói a semana de 7 dias a partir de uma data inicial AAAA-MM-DD (validada). */
export function semanaDeInicio(ini: string): SemanaFechada | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ini)) return null;
    const iniMs = Date.parse(`${ini}T00:00:00Z`);
    if (Number.isNaN(iniMs) || iso(iniMs) !== ini) return null;
    return {
        ini,
        fim: iso(iniMs + 6 * DIA_MS),
        antIni: iso(iniMs - 7 * DIA_MS),
        antFim: iso(iniMs - DIA_MS),
    };
}

/** Verdadeiro no domingo a partir das 08:00 no horário de Brasília. */
export function ehHoraDoRelatorioDomingo(agora = new Date()): boolean {
    const brt = new Date(agora.getTime() - 3 * 3600e3);
    return brt.getUTCDay() === 0 && brt.getUTCHours() >= 8;
}

/**
 * Classifica cada peça publicada na semana usando os mesmos limites do Calcula Trabalhador:
 * abaixo de 100 de alcance (ou visualizações) nunca vira regra: entra como amostra_baixa.
 */
export function classificarPeca(peca: PecaEntrada, mediaAlcance: number): PecaSemana {
    const baseAmostra = Math.max(peca.alcance, peca.views);
    if (baseAmostra < AMOSTRA_MINIMA) {
        return { ...peca, veredito: "amostra_baixa", amostra_ok: false };
    }

    if (peca.tipo === "reels" && peca.assistido_s !== null) {
        if (peca.assistido_s >= REELS_BOM_S) return { ...peca, veredito: "acima", amostra_ok: true };
        if (peca.assistido_s < REELS_RUIM_S) return { ...peca, veredito: "abaixo", amostra_ok: true };
    }

    if (mediaAlcance > 0 && peca.alcance >= mediaAlcance * 1.25) {
        return { ...peca, veredito: "acima", amostra_ok: true };
    }
    if (peca.salvos + peca.compart >= 5) {
        return { ...peca, veredito: "acima", amostra_ok: true };
    }
    if (mediaAlcance > 0 && peca.alcance <= mediaAlcance * 0.6 && peca.salvos === 0) {
        return { ...peca, veredito: "abaixo", amostra_ok: true };
    }
    return { ...peca, veredito: "normal", amostra_ok: true };
}

/** Monta acertos, falhas e ações objetivas só com base nos dados reais (sem concluir com amostra baixa). */
export function analisarSemana(
    kpis: KpiSemana[],
    pecasEntrada: PecaEntrada[],
    pendentes: PendenciaAprovacao[],
): { pecas: PecaSemana[]; acertos: string[]; falhas: string[]; acoes: string[] } {
    const comAlcance = pecasEntrada.filter((p) => p.alcance >= AMOSTRA_MINIMA);
    const mediaAlcance = comAlcance.length > 0 ? comAlcance.reduce((s, p) => s + p.alcance, 0) / comAlcance.length : 0;
    const pecas = pecasEntrada.map((p) => classificarPeca(p, mediaAlcance));

    const acertos: string[] = [];
    const falhas: string[] = [];
    const acoes: string[] = [];

    for (const k of kpis) {
        if (k.indisponivel) continue;
        if (k.variacao !== null && k.variacao >= 20 && k.atual >= 5) {
            acertos.push(`${k.nome}: subiu ${k.variacao}% (${inteiro(k.anterior)} para ${inteiro(k.atual)}).`);
        } else if (k.variacao !== null && k.variacao <= -25 && k.anterior >= 10) {
            falhas.push(`${k.nome}: caiu ${Math.abs(k.variacao)}% (${inteiro(k.anterior)} para ${inteiro(k.atual)}).`);
        }
    }

    const boas = pecas.filter((p) => p.amostra_ok && p.veredito === "acima");
    const fracas = pecas.filter((p) => p.amostra_ok && p.veredito === "abaixo");
    const poucaAmostra = pecas.filter((p) => !p.amostra_ok);

    for (const p of boas.slice(0, 3)) {
        const detalhe = p.assistido_s !== null ? `${p.assistido_s.toFixed(1).replace(".", ",")} s assistidos` : `${inteiro(p.alcance)} de alcance`;
        acertos.push(`${p.canal}/${p.tipo} "${p.slug}": acima da média (${detalhe}, ${inteiro(p.salvos)} salvos).`);
    }
    for (const p of fracas.slice(0, 3)) {
        const detalhe = p.assistido_s !== null ? `${p.assistido_s.toFixed(1).replace(".", ",")} s assistidos` : `${inteiro(p.alcance)} de alcance`;
        falhas.push(`${p.canal}/${p.tipo} "${p.slug}": abaixo do esperado (${detalhe}).`);
        acoes.push(`Rever abertura ou capa de "${p.slug}" antes de repetir o tema.`);
    }

    if (boas.length > 0) {
        acoes.push(`Repetir a estrutura de "${boas[0].slug}" na próxima semana como experimento.`);
    }
    if (poucaAmostra.length > 0 && boas.length === 0 && fracas.length === 0) {
        acoes.push(`${poucaAmostra.length} peça(s) ficaram abaixo de ${AMOSTRA_MINIMA} de alcance: manter como experimento sem mudar regra ainda.`);
    }
    if (pecas.length === 0) {
        falhas.push("Nenhuma peça publicada na semana fechada.");
        acoes.push("Revisar a Agenda e aprovar as próximas postagens.");
    }
    if (pendentes.length > 0) {
        acoes.push(`${pendentes.length} item(ns) esperando aprovação na Agenda.`);
    }

    return { pecas, acertos, falhas, acoes };
}

export function montarKpi(id: string, nome: string, atual: number, anterior: number, meta: number | null, indisponivel = ""): KpiSemana {
    const k: KpiSemana = { id, nome, atual, anterior, variacao: indisponivel ? null : variacao(atual, anterior), meta };
    if (indisponivel) k.indisponivel = indisponivel;
    return k;
}

function escHtml(valor: string): string {
    return valor.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Formata o relatório semanal para o e-mail de domingo (zero travessão, cores da marca Rugemtugem). */
export function formatarRelatorioEmail(rel: RelatorioSemana): { assunto: string; texto: string; html: string } {
    const faixa = `${diaCurto(rel.semana.ini)} a ${diaCurto(rel.semana.fim)}`;
    const assunto = `Rugemtugem: relatório semanal (${faixa})`;

    const linhasTexto = [
        `Relatório semanal do rugemtugem.dev (${faixa})`,
        "",
        "Indicadores:",
        ...rel.kpis.map((k) => {
            if (k.indisponivel) return `- ${k.nome}: indisponível (${k.indisponivel})`;
            const varTxt = k.variacao === null ? "sem base anterior" : `${k.variacao >= 0 ? "+" : ""}${k.variacao}%`;
            return `- ${k.nome}: ${inteiro(k.atual)} (anterior ${inteiro(k.anterior)}, ${varTxt})`;
        }),
    ];
    if (rel.acertos.length) linhasTexto.push("", "Acertos:", ...rel.acertos.map((a) => `- ${a}`));
    if (rel.falhas.length) linhasTexto.push("", "Pontos de atenção:", ...rel.falhas.map((f) => `- ${f}`));
    if (rel.acoes.length) linhasTexto.push("", "Próximas ações:", ...rel.acoes.map((a) => `- ${a}`));
    if (rel.pendente_aprovacao.length) {
        linhasTexto.push("", "Esperando aprovação:", ...rel.pendente_aprovacao.map((p) => `- ${p.quando}: ${p.o_que}`));
    }

    const listaHtml = (titulo: string, itens: string[]) =>
        itens.length === 0
            ? ""
            : `<h3 style="margin:20px 0 8px;color:#1a202c;font-size:15px;">${escHtml(titulo)}</h3><ul style="margin:0;padding-left:18px;color:#2d3748;">${itens.map((i) => `<li style="margin:4px 0;">${escHtml(i)}</li>`).join("")}</ul>`;

    const linhasKpiHtml = rel.kpis
        .map((k) => {
            const valor = k.indisponivel ? `<em>${escHtml(k.indisponivel)}</em>` : `<strong>${inteiro(k.atual)}</strong>`;
            const comp = k.indisponivel ? "-" : `${inteiro(k.anterior)} (${k.variacao === null ? "novo" : `${k.variacao >= 0 ? "+" : ""}${k.variacao}%`})`;
            return `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${escHtml(k.nome)}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">${valor}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;color:#4a5568;">${comp}</td></tr>`;
        })
        .join("");

    const html = `
<div style="font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;max-width:640px;margin:0 auto;color:#1a202c;line-height:1.5;">
  <div style="background:#1a202c;color:#f7fafc;padding:20px 24px;border-radius:12px 12px 0 0;">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#ff8a5b;">Rugemtugem</p>
    <h1 style="margin:0;font-size:20px;">Relatório semanal (${escHtml(faixa)})</h1>
  </div>
  <div style="background:#ffffff;padding:20px 24px;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid #992A2B;">Indicador</th><th style="text-align:right;padding:8px;border-bottom:2px solid #992A2B;">Semana</th><th style="text-align:right;padding:8px;border-bottom:2px solid #992A2B;">Anterior</th></tr></thead>
      <tbody>${linhasKpiHtml}</tbody>
    </table>
    ${listaHtml("Acertos", rel.acertos)}
    ${listaHtml("Pontos de atenção", rel.falhas)}
    ${listaHtml("Próximas ações", rel.acoes)}
    ${listaHtml("Esperando aprovação na Agenda", rel.pendente_aprovacao.map((p) => `${p.quando}: ${p.o_que}`))}
    <p style="margin:24px 0 0;font-size:13px;color:#4a5568;">Veja o histórico completo em <a href="https://rugemtugem.dev/admin/semana" style="color:#992A2B;">rugemtugem.dev/admin/semana</a>.</p>
  </div>
</div>`.trim();

    return { assunto, texto: linhasTexto.join("\n"), html };
}
