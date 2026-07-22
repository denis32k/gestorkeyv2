# Atualização GestorKey 1.6.2

## Antes de atualizar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database`.
3. Extraia o ZIP sobre a pasta oficial do GestorKey.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

## Alteração no banco

A versão cria duas tabelas novas para o histórico das atualizações em massa:

- `InventoryBatch`;
- `InventoryBatchItem`.

A atualização é aditiva. Ela não remove produtos, estoque, clientes, pedidos ou vendas existentes.

## Teste rápido

Abra Estoque e teste, nesta ordem:

1. Atualizar estoque em massa;
2. baixar o modelo vazio;
3. baixar o exemplo preenchido;
4. exportar estoque atual;
5. importar XLSX ou CSV;
6. imprimir estoque;
7. consultar o histórico das alterações.
