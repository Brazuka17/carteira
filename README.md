# Carteira de Benefícios

App pessoal (PWA) que junta cartões, programas de pontos, clubes, assinaturas, cashback, cupons e benefícios, e responde
"o que uso nesta compra?" com um ranking em reais. Endereço: https://brazuka17.github.io/carteira/beneficios/

## Como funciona
- O repositório contém **só código**. Nenhum dado pessoal fica aqui.
- Mesmo login e mesmas regras dos Painéis (https://brazuka17.github.io/paineis/): Google com `spreadsheets.readonly`, token de 1 hora no navegador.
  Como os dois ficam no mesmo endereço, o login, a caixa de entrada e o "Sair" valem para os quatro apps.
- Lê a Base Histórica de Passagens: abas `Carteira_Itens`, `Carteira_Ofertas`, `Carteira_Economia`, `Carteira_Lojas`, `Carteira_Buscas`, `Promos_Pontos`
  e, sem cópia, `Anuidades_Clubes`, `Cartoes_Beneficiarios`, `Milheiro_Azul_Versoes` e `Milheiro_Outros_Versoes`.
  Aba que ainda não existe não quebra o app: ele avisa e segue com o resto.
- O que é preenchido aqui vai para a caixa de entrada ("Painéis - Entradas do App", `drive.file`) com os tipos
  `carteira_item`, `carteira_oferta` e `carteira_uso`; a rotina leva para as abas finais.
- Valor: tudo em reais. Pontos = pontos ÷ 1000 × milheiro do dia. Cashback e pontos valem igual. Ponto sem milheiro fica fora da soma, com aviso.
- Ordem de uma compra: cupom → clube da loja → promoção da bandeira → portal (só um) → cartão.

## Busca de ofertas
- O botão "Buscar ofertas agora" abre o Telegram com o pedido pronto ("ofertas: buscar agora"); o Claude no computador de casa roda a rotina e grava nas abas. O app não guarda chave do bot.
- A mesma rotina roda sozinha todo dia às 12h. Só leitura nos sites, sem ativar ofertas nem fazer login.

## Para você agora (v1.6)
- Primeira tela. Mostra até 5 oportunidades, das mais urgentes para as menos:
  - benefício do mês que vence antes da renovação;
  - pontos vencendo;
  - oferta nova ou acabando numa loja que vocês usam;
  - renovação perto;
  - faxina.
- "O que vou fazer?": 8 situações (comida, mercado, compra online, lazer, carro, transporte, viagem, streaming). Cada uma mostra os benefícios fixos, as ofertas e o melhor cartão.
- A faxina mostra um item por vez, com a pendência anotada. As opções são manter, corrigir, cancelei ou pular. A resposta vai para a caixa, como `carteira_item` com `pendencia: "—"`.

## Links e Sam's hoje (v1.7)
- Cada cartão e cada oferta tem um botão "Abrir" com o endereço oficial da loja. No celular, ele abre o app se estiver instalado.
- Quando a oferta tem cupom, aparece "Copiar cupom"; quando tem página de regra, aparece "Regra".
- "Promoções do Sam's hoje" fica na oferta do Sam's, na tela Mercado e na situação Mercado:
  - lê o catálogo público do site do Sam's (`/api/catalog_system/pub/products/search`), sem login. Só vai o nome genérico do produto e a marca;
  - promoção = preço menor que o "de" (ListPrice), com corte de 3%;
  - soma o cupom ou portal de pontos válido para o Sam's;
  - guarda o resultado 3 horas no aparelho.
  - `connect-src` do CSP libera só `https://www.samsclub.com.br`.

## Mercado: internet × loja (v1.4)
- Tela Mercado. O padronizado (limpeza, higiene, papel, enlatados, longa vida) vai para a loja online com o menor preço por unidade. Se a internet sair até 3% mais cara, ainda vai para a internet, porque chega em casa. Fruta, carne, pão e frios ficam sempre na loja física.
- Lê `Mercado_Lista` e `Mercado_Precos`. Itens e preços lançados no app vão para a caixa com os tipos `mercado_item` e `mercado_preco`.
- O que vocês compram entra de 4 jeitos:
  - lista digitada;
  - foto do cupom pelo Telegram;
  - Nota Fiscal Paulista (o Rafa entra no site e o Claude só lê);
  - print do app Meu Assaí.

## Estrutura
- `beneficios/` — página e manifesto (instala com ícone próprio).
- `modules/beneficios.js` — telas Comprar, Ofertas, Mercado, Carteira, Avisos e Economia, e o motor do ranking.
- `core.js`, `tema.js`, `extras.js`, `app.css`, `icones.js` — cópia dos Painéis v81, com dois ajustes: link do ícone do topo (`mod.home`)
  e endereços da busca e do Hoje (`P.rota`). Ao atualizar os Painéis, conferir se vale trazer a mudança para cá.
- `config.js` — Client ID OAuth (público), IDs das planilhas, pessoas e link do Telegram.
- `sw.js` — cache só dos arquivos do app; nunca dos dados.

## Colunas das abas (a ordem pode mudar; o app acha pelo nome)
- **Carteira_Itens:** ID · Nome · Tipo · Camada · Titular · Bandeira · Final do cartão · Custo (R$) · Periodicidade · Próxima cobrança · Pago com · Lojas · Categorias · Ganho · Valor do ganho · Programa dos pontos · Benefícios · Pontos vencem em · Meta · Situação · Fonte · Conferido em · Link · Benefício do mês · Situações (comida; mercado; online; lazer; carro; transporte; viagem; streaming) · Pendência ("—" = nada a conferir)
- **Carteira_Ofertas:** ID · Fonte · Programa · Camada · Loja · Categoria · Ganho · Valor · Programa dos pontos · Cupom · Mínimo (R$) · Teto (R$) · Válida de · Válida até · Quem · Exige cartão ou bandeira · Condições · Link · Lido em · Selo · Visto em · Busca · Tipo de vantagem
- **Tipo de vantagem** (v1.5) é o que você ganha. Pode ser:
  - `Assinatura ou renovação de clube`: só ao assinar ou renovar. Fica fora do ranking de compra e do Top 10, e o Mínimo é o valor da assinatura;
  - `Cupom de desconto`;
  - `Desconto direto no preço`;
  - `Cashback`;
  - `Pontos e milhas`;
  - `Benefício fixo`.

  Vazio = o app deduz pelo Ganho, pela Camada e pelas Condições. O app mostra também o "% efetivo" (pontos pelo milheiro do dia).
- **Carteira_Buscas:** ID · Início · Fim · Gatilho · Situação · Fontes lidas · Fontes com erro · Ofertas novas · Já conhecidas · Destaques · Observação
- **Carteira_Economia:** Data · Quem · Item · Loja · Valor da compra (R$) · Economia (R$) · Pontos · Programa · Origem · Selo · Observação
- **Carteira_Lojas:** Loja · Categoria · Compras em 12 meses · Gasto em 12 meses (R$) · Apelidos
- **Mercado_Lista:** ID · Item · Categoria · Marca · Tamanho · Unidade · Onde (vazio = pelo preço, Internet ou Loja) · Frequência (dias) · Última compra · Origem · Observação
- **Mercado_Precos:** Data · Item ID · Loja · Produto · Embalagem · Qtd unidades · Preço (R$) · Preço por unidade · Unidade · Fonte · Selo · Link · Busca
- Ganho: `pts/R$`, `% cashback`, `% desconto`, `R$ desconto` ou `—`. Camada: `cupom`, `clube`, `bandeira`, `portal`, `cartao`, `beneficio`, `programa`.
