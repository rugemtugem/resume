"use client";

import { useState } from "react";
import { useEnvio } from "../envio";
import { acaoGuardarLink } from "./acoes";
import { enderecoFinal, limparCodigo } from "@/lib/links/regras";
import type { LinkCurto } from "@/lib/links/regras";

const campo = "w-full min-h-11 px-3 rounded-lg bg-[var(--bg-primary)] border-2 border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]";
const rotulo = "block text-sm font-semibold mb-1.5";
const dica = "text-xs text-[var(--text-secondary)] mt-1";

/** Cadastro e edição de um link curto. Mostra, enquanto a pessoa digita, o endereço curto e para onde ele leva. */
export function FormularioDoLink({ link, site }: { link?: LinkCurto; site: string }) {
    const { estado, enviando, formulario, aoEnviar } = useEnvio(acaoGuardarLink, !link);
    const [v, setV] = useState<LinkCurto>(link ?? { codigo: "", titulo: "", destino: "/", utm_source: "instagram", utm_medium: "bio", utm_campaign: "" });
    // Depois de criar, o formulário volta ao começo, pronto para o próximo link.
    const [visto, setVisto] = useState(estado);
    if (estado !== visto) {
        setVisto(estado);
        if (!link && estado.ok) setV({ codigo: "", titulo: "", destino: "/", utm_source: "instagram", utm_medium: "bio", utm_campaign: "" });
    }
    const mudar = (chave: keyof LinkCurto) => (e: React.ChangeEvent<HTMLInputElement>) => setV((antes) => ({ ...antes, [chave]: e.target.value }));
    const codigo = limparCodigo(v.codigo || v.titulo);
    const id = (nome: string) => `link-${link?.codigo ?? "novo"}-${nome}`;

    return (
        <form ref={formulario} onSubmit={aoEnviar} className="space-y-4">
            {link && <input type="hidden" name="anterior" value={link.codigo} />}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor={id("titulo")} className={rotulo}>
                        Nome (só para a lista)
                    </label>
                    <input id={id("titulo")} name="titulo" type="text" required maxLength={80} value={v.titulo} onChange={mudar("titulo")} className={campo} />
                </div>
                <div>
                    <label htmlFor={id("codigo")} className={rotulo}>
                        Código do link curto
                    </label>
                    <input id={id("codigo")} name="codigo" type="text" maxLength={40} value={v.codigo} onChange={mudar("codigo")} autoCapitalize="none" spellCheck={false} aria-describedby={id("codigo-dica")} className={campo} />
                    <p id={id("codigo-dica")} className={dica}>
                        Em branco, sai do nome. Letras minúsculas, números e hífen.
                    </p>
                </div>
            </div>
            <div>
                <label htmlFor={id("destino")} className={rotulo}>
                    Destino no site
                </label>
                <input id={id("destino")} name="destino" type="text" required maxLength={300} value={v.destino} onChange={mudar("destino")} autoCapitalize="none" spellCheck={false} aria-describedby={id("destino-dica")} className={campo} />
                <p id={id("destino-dica")} className={dica}>
                    Um caminho do próprio site, começando com barra: /casos, /blog/nome-do-post ou /#contact.
                </p>
            </div>
            <fieldset className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <legend className="text-sm font-semibold mb-2">De onde vem o clique (utm)</legend>
                <div>
                    <label htmlFor={id("origem")} className={rotulo}>
                        Origem
                    </label>
                    <input id={id("origem")} name="utm_source" type="text" maxLength={60} value={v.utm_source} onChange={mudar("utm_source")} autoCapitalize="none" spellCheck={false} list="origens-de-link" className={campo} />
                    <p className={dica}>A rede: instagram, linkedin, whatsapp, email.</p>
                </div>
                <div>
                    <label htmlFor={id("meio")} className={rotulo}>
                        Meio
                    </label>
                    <input id={id("meio")} name="utm_medium" type="text" maxLength={60} value={v.utm_medium} onChange={mudar("utm_medium")} autoCapitalize="none" spellCheck={false} list="meios-de-link" className={campo} />
                    <p className={dica}>Onde o link fica: bio, destaque, story, post, assinatura.</p>
                </div>
                <div>
                    <label htmlFor={id("campanha")} className={rotulo}>
                        Campanha
                    </label>
                    <input id={id("campanha")} name="utm_campaign" type="text" maxLength={60} value={v.utm_campaign} onChange={mudar("utm_campaign")} autoCapitalize="none" spellCheck={false} className={campo} />
                    <p className={dica}>O assunto: diagnostico, casos, nome-do-post.</p>
                </div>
            </fieldset>
            <datalist id="origens-de-link">
                {["instagram", "linkedin", "whatsapp", "email", "google"].map((o) => (
                    <option key={o} value={o} />
                ))}
            </datalist>
            <datalist id="meios-de-link">
                {["bio", "destaque", "story", "post", "reels", "assinatura", "mensagem"].map((o) => (
                    <option key={o} value={o} />
                ))}
            </datalist>

            <div className="rounded-lg border border-dashed border-[var(--border-color)] p-4 text-sm space-y-1" aria-live="polite">
                <p>
                    <span className="font-semibold">Link curto:</span> <span className="break-all">{site}/r/{codigo || "..."}</span>
                </p>
                <p className="text-[var(--text-secondary)]">
                    <span className="font-semibold">Leva para:</span> <span className="break-all">{site}{enderecoFinal({ ...v, utm_source: v.utm_source.trim().toLowerCase(), utm_medium: v.utm_medium.trim().toLowerCase(), utm_campaign: v.utm_campaign.trim().toLowerCase() })}</span>
                </p>
            </div>

            {estado.erro && (
                <p role="alert" className="text-sm text-red-500">
                    {estado.erro}
                </p>
            )}
            {estado.ok && (
                <p role="status" className="text-sm text-emerald-500">
                    {estado.ok}
                </p>
            )}
            <button type="submit" disabled={enviando} className="inline-flex items-center justify-center min-h-11 px-5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] disabled:opacity-60">
                {enviando ? "Salvando..." : link ? "Salvar alterações" : "Criar link curto"}
            </button>
        </form>
    );
}
