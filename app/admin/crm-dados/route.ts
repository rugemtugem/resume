import { NextResponse } from "next/server";
import { adminLogado } from "@/lib/admin/sessao";
import { gravarEstadoDoCrm, lerEstadoDoCrm, listarVagasDoAlerta, marcarVaga } from "@/lib/crm";
import { STATUS_DA_VAGA, estadoValido } from "@/lib/crm/regras";

export const dynamic = "force-dynamic";

// Fica dentro de /admin porque o cookie da sessão só viaja para esse caminho. Quem chama é a página /crm.
const MAXIMO = 4 * 1024 * 1024;
const SEM_SESSAO = () => NextResponse.json({ erro: "Entre no painel para sincronizar o CRM." }, { status: 401, headers: { "cache-control": "no-store" } });

export async function GET() {
    if (!(await adminLogado())) return SEM_SESSAO();
    return NextResponse.json({ ...lerEstadoDoCrm(), vagas: listarVagasDoAlerta() }, { headers: { "cache-control": "no-store" } });
}

/** Grava o CRM inteiro. Se outro aparelho gravou antes, devolve 409 com o que está no servidor. */
export async function PUT(request: Request) {
    if (!(await adminLogado())) return SEM_SESSAO();
    if (!(request.headers.get("content-type") || "").startsWith("application/json")) return NextResponse.json({ erro: "Formato inválido." }, { status: 415 });
    const tamanho = Number(request.headers.get("content-length"));
    if (!Number.isFinite(tamanho) || tamanho <= 0 || tamanho > MAXIMO) return NextResponse.json({ erro: "Os dados passaram do tamanho aceito." }, { status: 413 });

    let corpo: { versao?: unknown; estado?: unknown };
    try {
        corpo = JSON.parse(await request.text());
    } catch {
        return NextResponse.json({ erro: "Formato inválido." }, { status: 400 });
    }
    if (typeof corpo.versao !== "number" || !Number.isInteger(corpo.versao) || !estadoValido(corpo.estado)) return NextResponse.json({ erro: "Formato inválido." }, { status: 400 });

    const versao = gravarEstadoDoCrm(corpo.versao, { oportunidades: corpo.estado.oportunidades, atividades: corpo.estado.atividades });
    if (versao === null) return NextResponse.json({ erro: "conflito", ...lerEstadoDoCrm() }, { status: 409 });
    return NextResponse.json({ versao });
}

/** Marca uma vaga do alerta como adicionada ao CRM ou descartada. */
export async function PATCH(request: Request) {
    if (!(await adminLogado())) return SEM_SESSAO();
    if (!(request.headers.get("content-type") || "").startsWith("application/json")) return NextResponse.json({ erro: "Formato inválido." }, { status: 415 });
    let corpo: { slug?: unknown; status?: unknown };
    try {
        corpo = JSON.parse((await request.text()).slice(0, 2000));
    } catch {
        return NextResponse.json({ erro: "Formato inválido." }, { status: 400 });
    }
    if (typeof corpo.slug !== "string" || !(STATUS_DA_VAGA as readonly unknown[]).includes(corpo.status)) return NextResponse.json({ erro: "Formato inválido." }, { status: 400 });
    if (!marcarVaga(corpo.slug, corpo.status as string)) return NextResponse.json({ erro: "Vaga não encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true });
}
