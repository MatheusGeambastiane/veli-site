# Como ler o funil de matrícula

## Início no navegador

Com consentimento de marketing, o site tenta emitir `InitiateCheckout` uma vez por chave `veli.meta.checkout.started.v1` no sessionStorage. As rotas compartilham a chave na mesma origem e aba. Uma passagem por uma rota pode suprimir a contagem na outra. O registro local também não garante entrega à Meta.

| Entrada normal, sem retomada de pedido | Momento da primeira tentativa com consentimento prévio |
| --- | --- |
| /checkout | Ao abrir o checkout, mesmo antes de escolher o idioma. O modal aberto também participa dessa regra. |
| /matriculas | Ao escolher a oferta e entrar na etapa de horários (`selection`), antes de a consulta de turmas terminar. |

Em /matriculas, visualizar a página, clicar no CTA ou escolher o idioma ainda não inicia o checkout da Meta. Se o catálogo de ofertas falhar ou vier vazio, não há oferta para selecionar. Se os horários falharem ou vierem vazios depois da escolha da oferta, o início já pode ter sido contado.

Sem consentimento, o Pixel não recebe o evento. Um aceite posterior em etapa elegível pode dispará-lo naquele momento. Em /matriculas, idioma e oferta ficam fora desse ouvinte. A retomada por pedido é excluída. A regra global foi preservada.

## Turma e pagamento

- `checkout_step_viewed` com `step=selection` indica a exibição da etapa. Em /matriculas o clique em um horário chama `selectSchedule`. Um visitante segue para identificação e um usuário com perfil completo pode seguir direto para revisão. Em /checkout pode haver uma turma pré-selecionada ou preferência por período. Não há neste fluxo um evento dedicado que prove o clique na turma. O campo `student_class_id` no pedido identifica a turma enviada, já em uma etapa posterior.
- Em /matriculas, `payment_review` representa a revisão das condições. Criar pedido, iniciar pagamento, gerar Pix e redirecionar ao gateway ainda deixam o pagamento em aberto.
- Para contar a primeira cobrança paga, conciliar a primeira confirmação financeira do backend por pedido e distinguir renovações. O navegador emite `checkout_completed` quando `isPaidStatus` aceita o retorno, inclusive alguns estados como `active` ou `confirmed`. Essa observação depende do retorno do usuário e pode se repetir. O site não envia `Purchase` diretamente nesse módulo. Os testes não verificam envio pelo servidor nem recebimento pela Meta.

Para comparar as rotas, separar entradas e eventos por jornada e origem. Não usar a diferença de contagens brutas como taxa de abandono. Uma métrica de clique explícito exigiria instrumentação própria e uma definição comum.

## Reprodução

Após o build de testes com a API local, execute `npm run test:e2e -- -g 'Meta isolado|cartão 6x|preserva dias'`. Os testes em e2e/checkout.spec.ts substituem o Pixel antes da hidratação, bloqueiam tráfego externo e simulam o catálogo, o pedido e o início do pagamento. O teste do AbacatePay verifica o corpo enviado pelo site a start-payment e o redirecionamento simulado. O parcelamento efetivo no provedor depende do backend e do contrato do gateway.

Referências no código em src/features/checkout/checkout-experience.tsx e src/shared/analytics/meta-pixel.ts.
