import { PaginaInterna, TopoInterno, Faixa } from "@/components/layout/pagina-interna";
import { FormularioDiagnostico } from "./formulario";

export const metadata = {
    title: "Diagnóstico rápido: onde a sua empresa perde cliente | Rugemtugem",
    description:
        "Quatro perguntas sobre processo, retorno ao cliente, sistemas e origem das vendas. O resultado sai na hora e você leva as respostas para o diagnóstico gratuito de 30 minutos pelo WhatsApp.",
    alternates: { canonical: "/diagnostico" },
};

const MIGALHAS = [{ nome: "Início", href: "/" }, { nome: "Diagnóstico" }];

export default function DiagnosticoPage() {
    return (
        <PaginaInterna migalhas={MIGALHAS}>
            <TopoInterno
                migalhas={MIGALHAS}
                selo="Quatro perguntas, um minuto"
                titulo="Onde a sua empresa"
                destaque="perde cliente?"
                texto="Responda sobre o caminho do cliente hoje. O resultado aparece aqui mesmo, e as respostas seguem com você para o diagnóstico gratuito de 30 minutos."
            />
            <Faixa fundo="secundario" largura="max-w-3xl">
                <FormularioDiagnostico />
            </Faixa>
        </PaginaInterna>
    );
}
