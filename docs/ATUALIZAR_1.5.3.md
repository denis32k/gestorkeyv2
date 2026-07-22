# Atualização 1.5.3 — Vendas por período e presença universal

## Antes de atualizar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database` por segurança.
3. Extraia o conteúdo do ZIP sobre a pasta oficial do GestorKey.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

O iniciador executa `prisma db push` e cria automaticamente os novos campos e a tabela de arquivos de geração. O pacote não contém o banco `gestorkey.db`.

## O que testar

### Resumo de vendas

1. Entre em **Vendas**.
2. Alterne de **Nova venda** para **Resumo**.
3. Teste os filtros **Dia**, **Semana**, **Mês** e **Período**.
4. Confira quantidade de vendas, itens, faturamento e ticket médio.

### Chave presença

1. Cadastre ou edite uma **Chave presença / cartão**.
2. Na pergunta da lâmina, marque que ela **não acompanha a chave**.
3. Confirme se a opção **Lâmina** aparece na composição.
4. Marque que a lâmina já vem integrada e confirme se ela desaparece da seleção da venda.

### Chave presença universal

1. Cadastre uma **Chave presença universal**.
2. Escolha Keydiy, VVDI, Aikey, Autel ou informe outra marca.
3. Configure lâmina, bateria e logotipo.
4. Entre em **Produtos e serviços > Arquivos de geração** e cadastre uma opção.
5. Na venda, pesquise o veículo e escolha o arquivo antes de adicionar a chave ao carrinho.

## Alterações no banco

- `Product.universalBrand`
- nova tabela `GenerationFile`
- `SaleItem.generationFileName`
- `SaleItem.generationPlatform`
