# Atualização 1.5.4 — Pedidos, arquivos vinculados e consulta técnica

## Antes de atualizar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database` por segurança.
3. Extraia o ZIP sobre a pasta oficial do GestorKey.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

O iniciador executará `prisma db push` e criará a tabela que liga produtos aos seus arquivos de geração. O ZIP não contém o banco `gestorkey.db`.

## O que testar

### Vendas e Pedidos

1. Abra **Vendas** e confirme que existe somente o atendimento e o carrinho.
2. Abra **Pedidos**.
3. Teste os filtros **Dia**, **Semana**, **Mês** e **Período**.
4. Confira pedidos, itens vendidos, faturamento e ticket médio.
5. Abra um pedido e veja produtos, composição e arquivo utilizado.

### Arquivos vinculados ao produto

1. Cadastre alguns arquivos em **Produtos e serviços > Arquivos de geração**.
2. Edite uma chave universal ou presença universal.
3. Marque **Esta chave precisa ser gerada**.
4. Selecione uma ou mais opções específicas para esse produto.
5. Abra a venda e confira que somente os arquivos vinculados aparecem.
6. Quando houver apenas uma opção, ela deve abrir pré-selecionada.

### Consulta técnica

1. Abra **Consulta técnica** no menu lateral.
2. Pesquise por veículo, ano, frequência ou transponder.
3. Confira compatibilidades, transponder, botões, composição e arquivos vinculados.

Nesta primeira fase, a consulta usa o catálogo local da loja. A Base GestorKey central será conectada a essa mesma página posteriormente.

## Alteração no banco

Nova tabela `ProductGenerationFile`, responsável por vincular cada produto às opções de geração permitidas.
