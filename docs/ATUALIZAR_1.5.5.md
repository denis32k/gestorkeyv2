# Atualização 1.5.5 — Base Técnica e venda por busca

## Antes de atualizar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database` por segurança.
3. Extraia o ZIP sobre a pasta oficial do GestorKey.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

O iniciador executará `prisma db push` e criará as estruturas da Base Técnica e das sugestões. O ZIP não contém o banco `gestorkey.db`.

## Teste da página Vendas

1. Abra **Vendas** sem digitar nada.
2. Confirme que o catálogo completo não aparece.
3. Caso já existam vendas, confira o carrossel **Mais vendidos**.
4. Digite parte do nome de um produto.
5. Confirme que somente os itens encontrados aparecem.
6. Adicione um item do carrossel e outro da busca ao carrinho.
7. Finalize a venda e atualize a página para conferir os atalhos.

## Teste da Consulta Técnica

1. Abra **Consulta técnica**.
2. Clique em **Adicionar só para minha loja**.
3. Cadastre marca, modelo, anos, lâmina, transponder, bateria e frequência.
4. Confira o selo **Somente sua loja**.
5. Pesquise por veículo, ano, lâmina ou transponder.
6. Em uma tela estreita, toque no card para abrir e fechar os detalhes.
7. Clique em **Sugerir correção** e envie uma observação.
8. Use **Sugerir informação** para enviar um veículo ainda não cadastrado.

## Base global e dados locais

- Registros `BASE` possuem `companyId` vazio e são vistos por todas as empresas.
- Registros `LOCAL` possuem a empresa proprietária e são vistos somente por ela.
- Sugestões são apenas solicitações pendentes; não alteram automaticamente nenhuma informação.
- A administração global usa o papel `SUPER_ADMIN`.

## Alterações no banco

Novas tabelas:

- `TechnicalRecord`
- `TechnicalSuggestion`

Essas tabelas não alteram produtos, estoque, clientes, pedidos ou arquivos de geração já existentes.
