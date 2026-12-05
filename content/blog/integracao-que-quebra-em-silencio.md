# A integração parou na sexta e ninguém viu até segunda

> Categoria: Empresas · slug: integracao-que-quebra-em-silencio
> SEO: Integração entre sistemas que para em silêncio
> DESC: Token que vence, aviso que chega duas vezes, erro que não avisa ninguém. Veja por que integrações param sem alarde e o que todo fluxo precisa ter.
> CAPA: eyebrow=Para empresas | destaque=ninguém viu | nota=Integração entre sistemas
> Agendar: 2026-12-17 09:00

**Resumo:** Integração entre sistemas quase nunca para com barulho. Ela simplesmente deixa de passar os dados, e alguém só percebe dias depois, quando o pedido não chegou ou o cliente reclamou. Este post mostra os motivos mais comuns e o que eu coloco em todo fluxo para a falha aparecer na hora.

## A cena de segunda de manhã

Na sexta à tarde, o pedido do site parou de chegar no sistema de gestão. Ninguém recebeu aviso. O fim de semana passou, os pedidos se acumularam, e na segunda alguém estranhou o estoque.

Aí começa a parte cara: descobrir quais pedidos ficaram para trás, lançar um por um e torcer para nenhum entrar duas vezes.

## Por que a integração para sem avisar

### O token venceu

Muitas APIs, como as que usam OAuth2, dão ao sistema um token de acesso com prazo de validade. Se ninguém programou a renovação, ou se a renovação falhou uma vez, a integração perde o acesso e para de funcionar.

### O aviso chegou duas vezes, ou não chegou

Webhook é o aviso automático que um sistema manda para o outro quando algo acontece, como "pedido novo". Esse aviso pode se perder se o outro lado estava fora do ar naquele minuto. E pode chegar repetido, quando quem manda tenta de novo por não ter certeza de que foi recebido.

### O erro não avisa ninguém

A integração tentou, deu erro e registrou o erro num lugar que ninguém abre. Para quem usa os sistemas, tudo parece normal.

### O reprocessamento duplica

Quando alguém percebe a falha e manda reprocessar, os pedidos que já tinham passado entram de novo. O problema muda de "pedido faltando" para "pedido em dobro".

## O que eu coloco em todo fluxo

1. **Registro de cada execução.** Cada vez que o fluxo roda, fica anotado o que entrou, o que saiu e se deu certo.
2. **Alerta quando falha.** O erro vai para alguém, por e-mail ou mensagem, na hora em que acontece.
3. **Reprocessar com segurança.** Antes de criar um pedido, o fluxo confere se ele já existe, usando o número do pedido como chave. Assim dá para mandar de novo sem duplicar.
4. **Renovação do acesso conferida.** Se o token não renovou, isso também vira alerta.

Nenhuma integração fica sem falha para sempre, porque os sistemas dos dois lados mudam. O que dá para garantir é que a falha apareça no mesmo dia.

## Como isso aparece na S&S Comércio

Na S&S Comércio, liguei a Suri, ferramenta de atendimento no WhatsApp, ao Bling, o sistema de gestão. A integração funciona nos dois sentidos, com webhooks, e foi migrada para fluxos do n8n, uma ferramenta de automação em que cada passo do fluxo fica visível.

O caso está em [pedido do WhatsApp direto no Bling](/casos/ss-comercio-whatsapp-bling).

## Perguntas frequentes

### Como saber se a minha integração tem esse problema?

Pergunte a quem cuida dela: "se parar agora, quem fica sabendo e quando?". Se a resposta for "a gente vê quando alguém reclama", vale olhar.

### Integração feita em ferramenta pronta também quebra?

Quebra pelos mesmos motivos, porque depende dos mesmos tokens e avisos. A diferença está em quanto a ferramenta mostra o erro e deixa reprocessar.

### Dá para colocar alerta numa integração que já existe?

Na maioria das vezes, dá, sem refazer tudo. No diagnóstico gratuito de 30 minutos eu olho como ela está montada e digo o que falta. O serviço está em [integração de WhatsApp com sistema de gestão](/servicos/integracao-whatsapp-erp).
