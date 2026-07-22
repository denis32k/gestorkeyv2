# Atualização GestorKey 1.6.3

## O que mudou

- componentes da chave deixam de bloquear a venda;
- o chaveiro pode escolher **Não incluir / cliente já possui**;
- componentes integrados continuam escondidos;
- o total da chave é recalculado conforme os componentes realmente entregues;
- estoque em massa ganhou seleção individual e seleção dos itens filtrados;
- reajuste de preço e custo ficou fechado em um botão e só afeta os itens selecionados;
- campos vazios no estoque em massa são ignorados;
- estoque no celular passou a usar cartões compactos que abrem ao tocar;
- cadastro de produto no celular ganhou seções recolhíveis para estoque, dados técnicos, composição, compatibilidade e observações;
- desktop continua exibindo o formulário completo.

## Como aplicar

1. Execute `Parar GestorKey.bat`.
2. Extraia o ZIP sobre a pasta oficial.
3. Confirme a substituição dos arquivos.
4. Execute `Iniciar GestorKey.bat`.

Esta atualização não altera a estrutura do banco de dados.

## Teste recomendado

1. Abra uma venda de chave composta.
2. Remova bateria, lâmina ou outro componente usando **Não incluir / cliente já possui**.
3. Confirme se o total muda e se apenas os componentes escolhidos baixam do estoque.
4. Abra Estoque → Atualizar em massa.
5. Selecione alguns itens e aplique um reajuste percentual.
6. Preencha apenas um dos campos de uma linha e confirme que os demais permanecem inalterados.
7. No celular, abra Estoque e confira os cartões compactos.
8. No celular, abra o cadastro de produto e teste as seções recolhíveis.
