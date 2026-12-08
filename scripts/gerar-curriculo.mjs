// Gera o currículo em PDF a partir dos mesmos dados da página /resume.
// Uso: node scripts/gerar-curriculo.mjs          versão do site, grava em public/curriculo/
//      node scripts/gerar-curriculo.mjs --ats              versão para candidaturas (ATS), narrativa de IA aplicada
//      node scripts/gerar-curriculo.mjs --ats solucoes     narrativa de soluções, CRM e RevOps
//      As versões ATS gravam em ../curriculo/, ou no caminho .pdf passado no fim. Precisa do Google Chrome.
// Mudou o texto em data/translations.ts ou data/resume-data.ts? Rode de novo e suba o PDF junto.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { about, personalInfo, skills } from "../data/resume-data.ts";
import { translations } from "../data/translations.ts";
import { ATS as ATS_IA, ATS_SOLUCOES } from "../data/curriculo-ats.ts";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const t = translations.pt;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fonte = (peso) => pathToFileURL(join(RAIZ, "public", "fontes", `inter-latin-${peso}-normal.woff`)).href;
const limpo = (url) => url.replace(/^https?:\/\//, "");
// O marcador vai como texto: bolinha de CSS some na extração e o ATS lê tudo como parágrafo corrido.
const ponto = (d) => `<li>• ${esc(d)}</li>`;
// No ATS a data vai em número (08/2024): leitor de currículo em inglês não entende "Ago" nem "Dez".
const MESES = { Jan: "01", Fev: "02", Mar: "03", Abr: "04", Mai: "05", Jun: "06", Jul: "07", Ago: "08", Set: "09", Out: "10", Nov: "11", Dez: "12" };
const periodoAts = (p) => p.replace(/\b([A-Z][a-z]{2})\/(\d{4})/g, (m, mes, ano) => (MESES[mes] ? `${MESES[mes]}/${ano}` : m));

const grupos = [
    [t.skills.technology, skills.technology],
    [t.skills.ai, skills.ai],
    [t.skills.tools, skills.tools],
    [t.skills.ux, skills.ux],
];
// No PDF entram os projetos mais recentes e de maior peso; a lista inteira fica na página.
const projetos = t.projects.items.slice(0, 8);

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Currículo de ${esc(personalInfo.name)}</title>
<style>
@font-face { font-family: "Inter"; font-weight: 400; src: url("${fonte(400)}") format("woff"); }
@font-face { font-family: "Inter"; font-weight: 600; src: url("${fonte(600)}") format("woff"); }
@font-face { font-family: "Inter"; font-weight: 800; src: url("${fonte(800)}") format("woff"); }
@page { size: A4; margin: 12mm 14mm 11mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 400 9.1pt/1.4 "Inter", system-ui, sans-serif; color: #2d3748; }
h1 { margin: 0; font-size: 23pt; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; color: #1a202c; }
.cargo { margin: 3pt 0 0; font-size: 11pt; font-weight: 600; color: #992A2B; }
.contatos { margin: 7pt 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 2pt 14pt; font-size: 8.8pt; color: #4a5568; }
.contatos a { color: inherit; text-decoration: none; }
header { padding-bottom: 9pt; border-bottom: 2pt solid #992A2B; }
h2 { margin: 10pt 0 4pt; font-size: 10.5pt; font-weight: 800; color: #992A2B; letter-spacing: 0.01em; display: flex; align-items: center; gap: 6pt; break-after: avoid; }
h2::before { content: ""; width: 14pt; height: 3pt; border-radius: 2pt; background: #EE6936; }
p { margin: 0 0 4pt; }
.grupos { display: grid; grid-template-columns: 1fr 1fr; gap: 5pt 16pt; }
.grupos b { display: block; font-weight: 600; color: #1a202c; }
.item { margin-bottom: 7pt; break-inside: avoid; }
.linha { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
.linha b { font-weight: 800; color: #1a202c; font-size: 9.8pt; }
.linha span { white-space: nowrap; color: #4a5568; font-size: 8.6pt; }
.papel { font-weight: 600; color: #4a5568; margin: 0 0 2pt; }
ul.pontos { margin: 0; padding-left: 0; list-style: none; }
ul.pontos li { margin-bottom: 1pt; padding-left: 9pt; text-indent: -9pt; }
.tec { color: #4a5568; font-size: 8.4pt; margin-top: 2pt; }
.projetos { display: grid; grid-template-columns: 1fr 1fr; gap: 6pt 16pt; }
.projetos .item { margin: 0; }
.projetos b { display: block; font-weight: 600; color: #1a202c; }
.funcao { display: block; font-style: normal; font-weight: 600; font-size: 8.4pt; color: #992A2B; }
.formacao { display: grid; grid-template-columns: 1fr 1fr; gap: 3pt 16pt; }
footer { margin-top: 7pt; padding-top: 5pt; border-top: 0.6pt solid #e2e8f0; font-size: 8pt; color: #4a5568; }
</style>
</head>
<body>
<header>
  <h1>${esc(personalInfo.name)}</h1>
  <p class="cargo">${esc(personalInfo.title)}</p>
  <ul class="contatos">
    <li>${esc(personalInfo.location)}</li>
    <li>${esc(personalInfo.phone)}</li>
    <li><a href="mailto:${esc(personalInfo.email)}">${esc(personalInfo.email)}</a></li>
    <li><a href="${esc(personalInfo.website)}">${esc(limpo(personalInfo.website))}</a></li>
    <li><a href="${esc(personalInfo.linkedin)}">${esc(limpo(personalInfo.linkedin))}</a></li>
    <li><a href="${esc(personalInfo.github)}">${esc(limpo(personalInfo.github))}</a></li>
  </ul>
</header>

<h2>Resumo</h2>
<p>${esc(about.summary)} ${esc(about.description)}</p>

<h2>Competências</h2>
<div class="grupos">
  ${grupos.map(([nome, itens]) => `<div><b>${esc(nome)}</b>${esc(itens.join(", "))}</div>`).join("\n  ")}
</div>

<h2>Experiência</h2>
${t.experience.items
    .map(
        (e) => `<div class="item">
  <div class="linha"><b>${esc(e.company)}</b><span>${esc(e.period)} · ${esc(e.location)}</span></div>
  <p class="papel">${esc(e.role)}</p>
  <ul class="pontos">${e.description.map(ponto).join("")}</ul>
</div>`,
    )
    .join("\n")}

<h2>Projetos selecionados</h2>
<div class="projetos">
${projetos.map((p) => `  <div class="item"><b>${esc(p.name)}</b><i class="funcao">${esc(p.myRole)}</i>${esc(p.description)}<div class="tec">${esc(p.tools.join(", "))}</div></div>`).join("\n")}
</div>

<h2>Formação</h2>
<div class="formacao">
${t.education.items.map((f) => `  <div><b style="font-weight:600;color:#1a202c">${esc(f.degree)}</b><br>${esc(f.institution)} · ${esc(f.period)}</div>`).join("\n")}
</div>

<footer>Mais projetos e casos de clientes em ${esc(limpo(personalInfo.website))}/casos e ${esc(limpo(personalInfo.website))}/projetos.</footer>
</body>
</html>
`;

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!existsSync(CHROME)) {
    console.error("Não achei o Google Chrome. Informe o caminho na variável CHROME.");
    process.exit(1);
}

// Versão ATS: uma coluna, títulos em texto, nada que o leitor de currículo tenha de adivinhar.
// Nome, contatos, empresas, períodos, formação e projetos saem dos mesmos dados da página /resume.
function htmlAts(ATS) {
    const exps = ATS.ordem.map((nome) => {
        // A chave do ATS é o nome sem o parêntese ("Sales Prime (Prosperus Club...)" vira "Sales Prime").
        const e = t.experience.items.find((x) => x.company.split(" (")[0] === nome);
        if (!e) throw new Error(`Experiência sem dados no site: ${nome}`);
        const a = ATS.experiencias[nome];
        if (!a) throw new Error(`Experiência sem pontos no ATS: ${nome}`);
        return `<div class="item">
  <div class="linha"><b>${esc(a.empresa ?? e.company)}</b><span>${esc(periodoAts(e.period))}</span></div>
  <p class="papel">${esc(a.cargo ?? e.role)} · ${esc(a.local ?? e.location)}</p>
  ${a.texto ? `<p>${esc(a.texto)}</p>` : ""}
  <ul class="pontos">${a.pontos.map(ponto).join("")}</ul>
  <p class="tec">Tecnologias: ${esc(e.technologies.join(", "))}.</p>
</div>`;
    });
    const projs = ATS.projetos.map((comeco) => {
        const p = t.projects.items.find((x) => x.name.startsWith(comeco));
        if (!p) throw new Error(`Projeto sem dados no site: ${comeco}`);
        return `<div class="item"><b>${esc(p.name)}</b><p class="papel">${esc(p.myRole)}</p><p>${esc(p.description)} Ferramentas: ${esc(p.tools.join(", "))}.</p></div>`;
    });
    const cursos = t.education.items.map((f) => `<li>• ${esc(f.degree)}, ${esc(f.institution)}, ${esc(ATS.tipoDoCurso[f.degree] ?? "curso")}, ${esc(f.period)}.</li>`);
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${esc(personalInfo.name)}: ${esc(ATS.titulo)}</title>
<style>
@font-face { font-family: "Inter"; font-weight: 400; src: url("${fonte(400)}") format("woff"); }
@font-face { font-family: "Inter"; font-weight: 600; src: url("${fonte(600)}") format("woff"); }
@font-face { font-family: "Inter"; font-weight: 800; src: url("${fonte(800)}") format("woff"); }
@page { size: A4; margin: 13mm 15mm 13mm; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 400 9.4pt/1.42 "Inter", Arial, sans-serif; color: #1a202c; }
h1 { margin: 0; font-size: 21pt; font-weight: 800; line-height: 1.1; }
.cargo { margin: 3pt 0 4pt; font-size: 10.5pt; font-weight: 600; color: #992A2B; }
.contatos { margin: 0; color: #2d3748; }
h2 { margin: 11pt 0 4pt; padding-bottom: 2pt; border-bottom: 1pt solid #992A2B; font-size: 10pt; font-weight: 800; color: #992A2B; text-transform: uppercase; letter-spacing: 0.04em; break-after: avoid; }
p { margin: 0 0 3pt; }
.item { margin-bottom: 7pt; break-inside: avoid; }
.linha { display: flex; justify-content: space-between; gap: 10pt; }
.linha b { font-weight: 800; font-size: 9.8pt; }
.linha span { white-space: nowrap; color: #2d3748; }
.papel { font-weight: 600; color: #2d3748; margin: 0 0 2pt; }
ul { margin: 0 0 2pt; padding-left: 0; list-style: none; }
li { margin-bottom: 1pt; padding-left: 9pt; text-indent: -9pt; }
.tec { color: #2d3748; font-size: 8.8pt; }
b { font-weight: 800; }
.comp p { margin-bottom: 2pt; }
.comp b { font-weight: 600; }
</style>
</head>
<body>
<h1>${esc(personalInfo.name)}</h1>
<p class="cargo">${esc(ATS.titulo)}</p>
<p class="contatos">${esc(personalInfo.location)}, Brasil · ${esc(personalInfo.phone)} · ${esc(personalInfo.email)}</p>
<p class="contatos">${esc(limpo(personalInfo.linkedin))} · ${esc(limpo(personalInfo.website))} · ${esc(limpo(personalInfo.github))}</p>

<h2>Resumo profissional</h2>
${ATS.resumo.map((r) => `<p>${esc(r)}</p>`).join("\n")}

<h2>Competências-chave</h2>
<div class="comp">${ATS.competencias.map(([n, v]) => `<p><b>${esc(n)}:</b> ${esc(v)}</p>`).join("")}</div>

<h2>Experiência profissional</h2>
${exps.join("\n")}

<h2>Projetos selecionados</h2>
${projs.join("\n")}

<h2>Formação e certificações</h2>
<ul>${cursos.join("")}</ul>
<p>Portfólio e casos em ${esc(limpo(personalInfo.website))}. Referências mediante solicitação.</p>
</body>
</html>
`;
}

function imprimir(conteudo, pdf) {
    const pasta = mkdtempSync(join(tmpdir(), "curriculo-"));
    const arquivoHtml = join(pasta, "curriculo.html");
    writeFileSync(arquivoHtml, conteudo);
    mkdirSync(dirname(pdf), { recursive: true });
    // --no-pdf-header-footer: sem data, título e caminho do arquivo impressos nas margens.
    execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${join(pasta, "perfil")}`, "--virtual-time-budget=4000", `--print-to-pdf=${pdf}`, pathToFileURL(arquivoHtml).href], { stdio: "ignore" });
    console.log(`Currículo gerado: ${pdf}`);
}

const ats = process.argv.indexOf("--ats");
if (ats >= 0) {
    const solucoes = process.argv.includes("solucoes");
    const caminho = process.argv.slice(ats + 1).find((a) => a.endsWith(".pdf"));
    const nome = solucoes ? "Fabio-Rugemtugem-Curriculo-ATS-Solucoes.pdf" : "Fabio-Rugemtugem-Curriculo-ATS.pdf";
    imprimir(htmlAts(solucoes ? ATS_SOLUCOES : ATS_IA), caminho ?? join(RAIZ, "..", "curriculo", nome));
} else {
    imprimir(html, join(RAIZ, "public", "curriculo", "Fabio-Rugemtugem-Curriculo.pdf"));
}
