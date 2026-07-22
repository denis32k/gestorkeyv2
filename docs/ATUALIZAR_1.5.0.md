# Atualização 1.5.0 — Produto Inteligente e Venda Inteligente

## Antes de aplicar
1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database` por segurança.

## Como aplicar
1. Extraia este pacote por cima da pasta oficial do GestorKey.
2. Confirme a substituição dos arquivos.
3. Execute `Iniciar GestorKey.bat`.
4. Aguarde o Prisma atualizar a estrutura do banco automaticamente.

## O banco existente será apagado?
Não. O pacote não contém `database/gestorkey.db`.

O comando `prisma db push` adicionará novas tabelas e campos à base existente. Clientes, produtos e saldos atuais devem ser preservados. Produtos antigos entram automaticamente como `Produto comum` e podem ser editados depois.

## Principais novidades
- Cadastro por categoria de chave.
- Composição automática por tipo de produto.
- Frequência, botões, transponder, compatibilidades e códigos residenciais.
- Venda funcional com carrinho.
- Modal rápido para selecionar componentes.
- Estoque visível no modal.
- Entrada rápida de estoque para usuários autorizados.
- Baixa automática dos componentes.
- Proteção e auditoria de alteração de preço.
- Cliente, pagamento e vendas recentes.

## Teste recomendado
1. Cadastre uma bateria na categoria `Bateria`.
2. Cadastre uma lâmina na categoria `Lâmina`.
3. Cadastre um transponder na categoria `Transponder`.
4. Cadastre uma chave canivete e escolha os itens sugeridos.
5. Abra `Vendas` e adicione a chave canivete.
6. Confirme os componentes e finalize.
7. Confira a baixa dos saldos em `Estoque`.
8. Gere um novo feedback ZIP.
