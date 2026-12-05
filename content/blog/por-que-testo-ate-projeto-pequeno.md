# Calculadora errada é pior do que calculadora nenhuma

> Categoria: Empresas · slug: por-que-testo-ate-projeto-pequeno
> SEO: Por que testo até projeto pequeno
> DESC: Um teste automatizado trava a regra para ela não mudar sem querer. Por que eu testo até projeto pequeno e o que testar numa automação.
> CAPA: eyebrow=Para empresas | destaque=calculadora nenhuma | nota=Por que eu testo até projeto pequeno
> Agendar: 2027-01-07 09:00

**Resumo:** Quem usa uma calculadora confia no número que ela mostra. Se o número está errado, a pessoa toma decisão em cima do erro, sem saber. Por isso eu escrevo testes automatizados até em projeto pequeno. Este post mostra o que um teste faz, quando ele roda e o que testar numa automação.

## O erro que ninguém vê

Uma conta errada não dá aviso. A tela abre, o número aparece, tudo parece funcionar. O erro só aparece quando alguém confere à mão, e quase ninguém confere.

Por isso uma ferramenta que calcula errado faz mais estrago do que a falta dela. Sem a ferramenta, a pessoa procura a resposta em outro lugar. Com a ferramenta errada, ela para de procurar.

## O exemplo do Calcula Trabalhador

O Calcula Trabalhador é um projeto meu de cálculos trabalhistas e fiscais. Cada regra de cálculo tem teste: um caso com a entrada e o resultado esperado, conferido contra a fonte oficial.

Em 21/11/2026, o projeto tinha 399 testes automatizados passando. Cada um é uma regra que não muda sem alguém perceber.

## O que um teste faz

Um teste automatizado é um pequeno programa que roda o sistema com uma entrada conhecida e confere a resposta. Se a resposta mudou, o teste falha e diz onde.

Na prática, ele trava a regra. Quando eu mexo numa parte do código para corrigir outra coisa, o teste mostra na hora se quebrei algo que estava certo.

## Teste antes de cada publicação

No Calcula Trabalhador, os testes rodam antes de cada publicação. Se um falha, nada sobe para o site até a regra ser corrigida.

Isso troca uma pergunta difícil ("será que eu quebrei alguma coisa?") por uma resposta automática, toda vez.

## O que testar numa automação

Automação também calcula, copia e decide. Os testes que eu considero obrigatórios:

- **Entrada errada.** O cliente digitou o CEP com letra, o pedido veio sem quantidade. O fluxo precisa recusar e avisar, em vez de seguir com o dado ruim.
- **Sistema fora do ar.** O outro lado não respondeu. O fluxo precisa guardar o pedido para tentar de novo, em vez de perder.
- **Dado repetido.** O mesmo pedido chegou duas vezes. O fluxo precisa reconhecer e não criar em dobro.

Esses três casos são os que mais aparecem quando uma automação vai para o dia a dia.

## Perguntas frequentes

### Projeto pequeno precisa mesmo de teste?

Precisa dos testes das regras que, se errarem, causam prejuízo. Em projeto pequeno, isso costuma ser pouca coisa, e por isso mesmo é rápido de fazer.

### Teste deixa o projeto mais caro?

Leva tempo no começo. Em troca, cada mudança depois sai mais rápida, porque ninguém precisa conferir tudo à mão para saber se quebrou algo.

### Como sei se o sistema que eu contratei tem teste?

Pergunte a quem fez: "o que roda antes de publicar uma mudança?". No diagnóstico gratuito de 30 minutos eu também olho como o seu sistema é conferido antes de ir para o ar.
