"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { LEITURA, PERGUNTAS, montarResultado, mensagemDoDiagnostico, respondidas, type Area, type Respostas } from "@/lib/diagnostico/regras";
import { linkWhatsApp } from "@/lib/contato";
import { track } from "@/lib/analytics";
import { trackMeta } from "@/lib/meta-pixel";

// As respostas ficam só na memória da página. Nada vai para o servidor: quem decide mandar é a pessoa, no WhatsApp.
export function FormularioDiagnostico() {
    const [respostas, setRespostas] = useState<Respostas>({});
    const [mostrar, setMostrar] = useState(false);
    const [faltou, setFaltou] = useState(false);
    const resultadoRef = useRef<HTMLHeadingElement>(null);

    const total = PERGUNTAS.length;
    const feitas = respondidas(respostas);
    const resultado = montarResultado(respostas);

    useEffect(() => {
        if (mostrar) resultadoRef.current?.focus();
    }, [mostrar]);

    function escolher(area: Area, opcao: string) {
        setRespostas((r) => ({ ...r, [area]: opcao }));
        setFaltou(false);
    }

    function verResultado(evento: React.FormEvent) {
        evento.preventDefault();
        if (!resultado.completo) {
            setFaltou(true);
            const primeira = PERGUNTAS.find((p) => !respostas[p.id]);
            if (primeira) document.getElementById(`pergunta-${primeira.id}`)?.focus();
            return;
        }
        setMostrar(true);
        track("diagnostico_concluido", { cta_id: resultado.prioridades[0] ?? "sem_prioridade" });
        trackMeta("Lead", { content_name: "diagnostico" });
    }

    function recomecar() {
        setRespostas({});
        setMostrar(false);
        document.getElementById(`pergunta-${PERGUNTAS[0].id}`)?.focus();
    }

    return (
        <div data-local="diagnostico">
            <form onSubmit={verResultado} noValidate className="space-y-6">
                <p className="text-sm text-[var(--text-secondary)]" aria-live="polite">
                    {feitas} de {total} respondidas
                </p>

                {PERGUNTAS.map((p, i) => {
                    const semResposta = faltou && !respostas[p.id];
                    return (
                        <fieldset
                            key={p.id}
                            id={`pergunta-${p.id}`}
                            tabIndex={-1}
                            aria-describedby={`ajuda-${p.id}${semResposta ? ` erro-${p.id}` : ""}`}
                            className={`scroll-mt-28 rounded-2xl border bg-[var(--bg-primary)] p-5 md:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-color)] ${
                                semResposta ? "border-[var(--primary-color)]" : "border-[var(--border-color)]"
                            }`}
                        >
                            <legend className="sr-only">{`Pergunta ${i + 1} de ${total}: ${p.titulo}`}</legend>
                            <p aria-hidden="true" className="text-sm font-semibold text-[var(--primary-color)] mb-2">
                                Pergunta {i + 1} de {total}
                            </p>
                            <p aria-hidden="true" className="text-xl md:text-2xl font-bold leading-snug mb-1">
                                {p.titulo}
                            </p>
                            <p id={`ajuda-${p.id}`} className="text-sm text-[var(--text-secondary)] mb-4">
                                {p.ajuda}
                            </p>
                            <div className="space-y-3">
                                {p.opcoes.map((o) => {
                                    const marcado = respostas[p.id] === o.id;
                                    return (
                                        <label
                                            key={o.id}
                                            className={`flex items-start gap-3 min-h-[48px] rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--primary-color)] ${
                                                marcado
                                                    ? "border-[var(--primary-color)] bg-[var(--primary-color)]/10"
                                                    : "border-[var(--border-color)] hover:border-[var(--primary-color)]/50"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name={p.id}
                                                value={o.id}
                                                checked={marcado}
                                                onChange={() => escolher(p.id, o.id)}
                                                className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary-color)]"
                                            />
                                            <span className="text-base leading-relaxed">{o.texto}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            {semResposta && (
                                <p id={`erro-${p.id}`} className="mt-3 text-sm font-semibold text-[var(--primary-color)]">
                                    Falta escolher uma resposta aqui.
                                </p>
                            )}
                        </fieldset>
                    );
                })}

                {!mostrar && (
                    <button
                        type="submit"
                        className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] shadow-xl hover:shadow-2xl transition-all inline-flex items-center justify-center gap-2"
                    >
                        Ver meu resultado
                        <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                )}
                {faltou && (
                    <p role="alert" className="text-sm font-semibold text-[var(--primary-color)]">
                        Responda as {total} perguntas para ver o resultado.
                    </p>
                )}
            </form>

            {mostrar && (
                <section aria-labelledby="titulo-resultado" className="scroll-mt-28 mt-10 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 md:p-8">
                    <h2 id="titulo-resultado" ref={resultadoRef} tabIndex={-1} className="text-2xl md:text-3xl font-bold mb-4 focus:outline-none">
                        {resultado.prioridades.length ? "Por onde eu começaria" : "O caminho parece bem cuidado"}
                    </h2>

                    {resultado.prioridades.length ? (
                        <ol className="space-y-5 mb-8">
                            {resultado.prioridades.map((area, i) => (
                                <li key={area} className="flex gap-4">
                                    <span
                                        aria-hidden="true"
                                        className="w-9 h-9 shrink-0 rounded-full bg-[#992A2B] text-white font-bold flex items-center justify-center"
                                    >
                                        {i + 1}
                                    </span>
                                    <div>
                                        <p className="font-semibold text-lg">{LEITURA[area].nome}</p>
                                        <p className="text-[var(--text-secondary)] leading-relaxed">{LEITURA[area].frase}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-[var(--text-secondary)] leading-relaxed mb-8">
                            Pelas suas respostas, o cliente tem caminho, retorno e origem marcados. Se mesmo assim a venda não
                            vem, vale olhar juntos onde o número trava.
                        </p>
                    )}

                    <p className="text-[var(--text-secondary)] leading-relaxed mb-2">
                        Isto é uma leitura rápida. No diagnóstico gratuito de 30 minutos você conta como o processo funciona
                        e eu digo o que dá para ligar, o que não vale a pena e por onde começar.
                    </p>
                    {/* Mesmo aviso do resto do site: só o Fábio atende, fora do horário comercial. */}
                    <p className="text-sm text-[var(--text-secondary)] mb-6">
                        Atendo poucos projetos por vez, fora do horário comercial. Se não couber agora, eu aviso na primeira resposta.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <a
                            href={linkWhatsApp(mensagemDoDiagnostico(respostas))}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-local="diagnostico_resultado"
                            onClick={() => trackMeta("Contact", { content_name: "diagnostico" })}
                            className="px-6 md:px-8 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] shadow-xl hover:shadow-2xl transition-all inline-flex items-center justify-center gap-2"
                        >
                            <FaWhatsapp className="w-5 h-5" aria-hidden="true" />
                            Marcar o diagnóstico pelo WhatsApp
                            <span className="sr-only"> (abre em outra aba, com as suas respostas já escritas)</span>
                        </a>
                        <button
                            type="button"
                            onClick={recomecar}
                            className="px-6 py-4 rounded-xl font-semibold border-2 border-[var(--border-color)] hover:bg-[var(--bg-secondary)] transition-all inline-flex items-center justify-center gap-2"
                        >
                            <RotateCcw className="w-5 h-5" aria-hidden="true" />
                            Refazer
                        </button>
                    </div>
                    <p className="mt-4 text-sm text-[var(--text-secondary)]">
                        A mensagem abre no seu WhatsApp para você ler antes de enviar. Este site não guarda as respostas.
                    </p>
                </section>
            )}
        </div>
    );
}
