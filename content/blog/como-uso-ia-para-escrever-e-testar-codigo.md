# Como eu uso IA para escrever e testar código

> Categoria: IA · slug: como-uso-ia-para-escrever-e-testar-codigo
> SEO: Como eu uso IA para escrever e testar código
> DESC: A IA escreve, eu descrevo a regra, leio cada mudança e rodo os testes. O jeito que eu trabalho com agentes de IA e o que nunca deixo para ela decidir.
> CAPA: eyebrow=Dicas de IA | destaque=escrever e testar código | nota=O que a IA faz e o que fica comigo
> Agendar: 2026-12-10 09:00

**Resumo:** Hoje boa parte do código que eu entrego passa por um agente de IA. Isso mudou a velocidade, e não mudou quem responde pelo resultado. Este post mostra como eu divido o trabalho com a IA, do pedido ao teste, e o que nunca deixo para ela decidir.

## Antes do código, a regra em português

Eu começo escrevendo o que o sistema precisa fazer, em frases curtas: o que entra, o que sai, o que acontece quando dá errado. Se eu não consigo escrever a regra, a IA também não vai acertar.

Esse texto vira o pedido. E costuma revelar uma dúvida de negócio que precisa ser resolvida com o cliente antes de qualquer linha de código.

## As regras do projeto ficam num arquivo

Cada projeto meu tem um arquivo de regras que a IA lê antes de começar: como rodar, como testar, o que não pode ser feito, como os textos devem soar. Assim eu não repito as mesmas instruções em toda conversa, e a IA não "esquece" uma regra importante no meio do trabalho.

## Código e teste no mesmo pedido

Peço o código junto com o teste que prova que ele funciona. O teste roda o sistema com uma entrada conhecida e confere a resposta. Se a IA escreveu algo errado, o teste falha e mostra onde.

## Eu leio cada mudança

A IA escreve rápido e com segurança, inclusive quando erra. Por isso eu leio o que mudou antes de aceitar: se a mudança faz o que foi pedido, se mexeu em algo que não devia e se o teste confere a coisa certa.

## Nada sobe sem passar pelos testes e pela tela

Antes de publicar, os testes rodam. Depois, eu abro a tela em localhost e uso como o cliente vai usar. Só então o código vai para o ar, e só com o OK de quem é dono do projeto.

## O que eu não deixo para a IA

- **Decisão de negócio.** O que o sistema deve fazer quando a regra não está clara.
- **Segredo.** Senha, chave de acesso e dado de cliente não entram no pedido.
- **Publicar.** Subir para produção é sempre uma decisão de pessoa.

## Perguntas frequentes

### A IA substitui o desenvolvedor?

Ela troca parte do trabalho de digitar por trabalho de descrever, revisar e testar. Alguém ainda precisa saber o que pedir e reconhecer quando a resposta está errada.

### Código escrito com IA é menos confiável?

Depende de como ele é conferido. Com teste, revisão e uma pessoa que responde pelo resultado, o risco é o mesmo de um código escrito à mão. Sem isso, o risco é maior.

### Dá para usar IA no desenvolvimento do sistema da minha empresa?

Dá, com essas mesmas travas. No diagnóstico gratuito de 30 minutos eu explico como eu trabalho e o que você recebe para acompanhar. O serviço está em [IA aplicada à operação](/servicos/ia-na-operacao).
