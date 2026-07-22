# Atualização 1.5.1 — Teste rápido e refinamento mobile

## O que mudou

- Página de clientes refeita especificamente para celular.
- Clientes aparecem em cartões compactos, sem a tabela desktop empilhada.
- Busca, filtro, indicadores e botão de adicionar foram reorganizados para o uso móvel.
- Veículos compatíveis aparecem como cartões recolhíveis no cadastro pelo celular.
- Somente o veículo em edição abre seus campos; os demais ficam compactos.
- Cadastro de veículos no desktop continua no formato rápido em linha.
- Botão temporário **Preencher exemplo** adicionado ao cadastro de novos itens.
- O botão usa a categoria selecionada para preencher automaticamente nome, código, preços, estoque e campos específicos.
- Há exemplos para lâmina, bateria, transponder, logotipo, carcaça, telecomando, controles e todos os tipos principais de chave.
- Ao testar uma chave composta, o sistema tenta selecionar automaticamente os primeiros componentes já cadastrados na categoria correta.

## Botão temporário

O auxiliar está isolado em `app/src/smart.tsx` pela constante:

```ts
const ENABLE_TEST_FILLER = true;
```

Quando os testes terminarem, basta trocar para `false` ou remover o bloco sinalizado como temporário.

## Como aplicar

1. Execute `Parar GestorKey.bat`.
2. Extraia este ZIP por cima da pasta oficial.
3. Confirme a substituição dos arquivos.
4. Execute `Iniciar GestorKey.bat`.

Esta atualização não altera o banco de dados.
