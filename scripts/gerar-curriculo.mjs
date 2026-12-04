// Gera o currículo em PDF a partir dos mesmos dados da página /resume.
// Uso: node scripts/gerar-curriculo.mjs   (precisa do Google Chrome instalado; grava em public/curriculo/)
// Mudou o texto em data/translations.ts ou data/resume-data.ts? Rode de novo e suba o PDF junto.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { about, personalInfo, skills } from "../data/resume-data.ts";
import { translations } from "../data/translations.ts";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const t = translations.pt;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fonte = (peso) => pathToFileURL(join(RAIZ, "public", "fontes", `inter-latin-${peso}-normal.woff`)).href;
const limpo = (url) => url.replace(/^https?:\/\//, "");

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
ul.pontos { margin: 0; padding-left: 11pt; }
ul.pontos li { margin-bottom: 1pt; }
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
  <ul class="pontos">${e.description.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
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
const pasta = mkdtempSync(join(tmpdir(), "curriculo-"));
const arquivoHtml = join(pasta, "curriculo.html");
writeFileSync(arquivoHtml, html);
const destino = join(RAIZ, "public", "curriculo");
mkdirSync(destino, { recursive: true });
const pdf = join(destino, "Fabio-Rugemtugem-Curriculo.pdf");
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${join(pasta, "perfil")}`, "--virtual-time-budget=4000", `--print-to-pdf=${pdf}`, pathToFileURL(arquivoHtml).href], { stdio: "ignore" });
console.log(`Currículo gerado: ${pdf}`);
console.log(`HTML usado: ${arquivoHtml}`);
