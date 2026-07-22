# Atualização GestorKey 1.5.7

## Antes de atualizar

1. Feche o navegador do GestorKey.
2. Execute `Parar GestorKey.bat`.
3. Faça uma cópia da pasta `database`.

## Aplicação

1. Extraia este ZIP sobre a pasta oficial do GestorKey.
2. Confirme a substituição dos arquivos.
3. Execute `Iniciar GestorKey.bat`.

## Correção de inicialização

A versão anterior parava no `prisma db push` ao tentar criar uma restrição única de código de barras. Esta atualização remove essa alteração arriscada. A API continua impedindo códigos duplicados dentro da mesma loja.

Não use `--accept-data-loss` e não apague o banco.

## Novidades

- marca/fabricante no cadastro do produto;
- campo de segurança técnica somente Sim ou Não;
- menu administrativo **Veículos e listas**;
- botão **Atualizar catálogo padrão**;
- cadastro rápido de novos modelos e frequências;
- listas administrativas usadas nos cadastros de produto, geração e Consulta Técnica.

## Observação sobre atualização automática

O catálogo ainda é local. Ele não consulta a internet nesta fase. O botão administrativo grava e atualiza a lista disponível nesta instalação. A sincronização automática será ligada ao futuro servidor central da Base GestorKey.
