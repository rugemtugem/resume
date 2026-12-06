# Como eu reviso um código que a IA escreveu

> Categoria: IA · slug: como-reviso-codigo-escrito-pela-ia
> SEO: Como revisar código escrito por IA antes de aceitar
> DESC: A IA escreve com segurança inclusive quando erra. O que eu confiro em cada mudança antes de aceitar: o pedido, o que mudou além dele, o teste e o segredo.
> CAPA: eyebrow=Dicas de IA | destaque=que a IA escreveu | nota=O que eu confiro antes de aceitar
> Agendar: 2027-01-02 09:00

**Resumo:** Boa parte do código que eu entrego passa por um agente de IA, e cada mudança passa por mim antes de ser aceita. A revisão tem uma ordem, e ela pega a maioria dos erros que a IA costuma cometer. Este post mostra essa ordem, para quem desenvolve e para quem contrata quem desenvolve.

## 1. A mudança faz o que eu pedi?

Releio o meu pedido e depois a mudança. Parece óbvio, mas a IA às vezes resolve um problema parecido com o que eu pedi, e a diferença está nos detalhes.

## 2. O que mudou além do pedido?

É a pergunta mais importante. A IA pode "aproveitar" para arrumar outra coisa, renomear uma função, mudar um texto ou apagar algo que parecia sem uso. Toda mudança fora do pedido precisa de um motivo, ou volta.

## 3. O teste confere a coisa certa?

Um teste que sempre passa não prova nada. Confiro se o teste falharia caso a regra estivesse errada. Às vezes troco um valor de propósito para ver o teste falhar.

## 4. O que acontece quando dá errado?

Entrada vazia, sistema do outro lado fora do ar, dado repetido. A IA costuma escrever o caminho feliz com cuidado e esquecer o resto.

## 5. Tem segredo ou dado sensível no código?

Senha, chave de acesso, e-mail de cliente colado num exemplo. Nada disso pode ir para o repositório. Confiro antes de cada envio.

## 6. Eu conseguiria explicar esta mudança?

Se eu não consigo explicar em duas frases o que a mudança faz e por quê, eu não aceito. Peço para a IA explicar, leio de novo ou refaço menor.

## Depois da revisão

Rodo todos os testes, abro a tela em localhost e uso como o cliente vai usar. Só então a mudança vai para o ar, com o OK de quem é dono do projeto.

## Perguntas frequentes

### Revisar não toma o tempo que a IA economizou?

Toma uma parte. O saldo continua positivo, porque ler e conferir é mais rápido do que escrever do zero. E o tempo de revisão é o que evita o retrabalho depois.

### Como saber se o meu fornecedor revisa o código da IA?

Pergunte o que acontece entre a IA escrever e o código ir para o ar. Se a resposta não tem teste nem revisão de uma pessoa, vale conversar.

### Isso vale para código escrito por gente?

Vale, quase tudo. A diferença é que com a IA o item 2, o que mudou além do pedido, aparece com mais frequência. No diagnóstico gratuito de 30 minutos eu mostro como eu trabalho e o que você acompanha.
