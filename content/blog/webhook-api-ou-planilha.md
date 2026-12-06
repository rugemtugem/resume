# Webhook, API ou planilha: qual ligação usar entre dois sistemas

> Categoria: Empresas · slug: webhook-api-ou-planilha
> SEO: Webhook, API ou planilha: como ligar dois sistemas
> DESC: Três jeitos de passar dados de um sistema para outro, explicados sem termo técnico: quando usar cada um, o que pode dar errado e qual eu escolho primeiro.
> CAPA: eyebrow=Para empresas | destaque=qual ligação usar | nota=Três jeitos de ligar dois sistemas
> Agendar: 2027-01-04 09:00

**Resumo:** Quando dois sistemas precisam trocar dados, existem três caminhos comuns: o webhook, a API e a planilha exportada. Os nomes assustam, mas a ideia de cada um é simples. Este post explica os três sem termo técnico, quando usar cada um e o que pode dar errado.

## Webhook: o sistema avisa

Webhook é o aviso automático que um sistema manda para o outro quando algo acontece. "Pedido novo", "pagamento confirmado", "contato criado".

- **Quando usar:** quando a informação precisa chegar na hora.
- **O que pode dar errado:** o aviso se perder se o outro lado estiver fora do ar, ou chegar duas vezes. Por isso a integração precisa registrar o que recebeu e não criar em dobro.

## API: o sistema pergunta

API é a porta que um sistema deixa aberta para outro buscar ou gravar dados, com permissão. Em vez de esperar o aviso, o sistema vai lá e pergunta: "quais pedidos mudaram desde ontem?".

- **Quando usar:** quando o outro sistema não avisa, quando é preciso buscar dados antigos ou quando a integração precisa gravar algo do outro lado.
- **O que pode dar errado:** o acesso vencer, o limite de pedidos por minuto ser atingido ou o formato dos dados mudar numa atualização.

## Planilha exportada: alguém leva

Um sistema exporta uma planilha, e alguém importa no outro. É a ligação mais simples de montar.

- **Quando usar:** quando a troca é rara, uma vez por mês, por exemplo, ou quando um dos sistemas não tem webhook nem API.
- **O que pode dar errado:** esquecer de exportar, importar duas vezes, mudar uma coluna e quebrar a importação. E o dado sempre chega atrasado.

## Qual eu escolho primeiro

1. Se a informação precisa chegar na hora e o sistema avisa, **webhook**.
2. Se o sistema não avisa, ou é preciso buscar ou gravar do outro lado, **API**.
3. Se a troca é rara ou não existe outra opção, **planilha**, com um passo a passo escrito para quem faz.

Muitas integrações usam os dois primeiros juntos: o webhook avisa que algo mudou, e a API busca o detalhe.

## Perguntas frequentes

### Como sei se o meu sistema tem API ou webhook?

Procure na documentação do sistema por "API", "integrações" ou "webhooks". Sistemas de gestão, CRMs e ferramentas de pagamento mais conhecidos costumam ter os dois.

### Planilha é sempre pior?

Para troca rara, ela pode ser a escolha certa, porque é simples e qualquer pessoa entende. O problema é quando a troca vira diária.

### Quem monta a integração precisa de acesso a tudo?

Precisa só do acesso que a integração usa, com permissão mínima. No diagnóstico gratuito de 30 minutos eu olho os seus sistemas e digo qual ligação faz sentido. O serviço está em [integração de WhatsApp com sistema de gestão](/servicos/integracao-whatsapp-erp).
