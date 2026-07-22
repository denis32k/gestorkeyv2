# Atualização GestorKey 1.5.8

## O que entra

- página **Catálogo Geral** para o lojista adicionar produtos prontos da Base GestorKey;
- modal de cadastro aberto com nome, foto, fabricante, composição, aplicações e informações técnicas já preenchidos;
- página administrativa **Base Geral de Produtos**;
- publicação ou atualização de um produto testado da loja na Base Geral;
- cópia das informações de geração vinculadas ao produto;
- página **Gerar etiquetas** com quantidade, tamanhos 40×25, 50×30 e 60×40 mm, preço e código de barras Code 128;
- montadora e veículo opcionais para lâmina, logotipo, carcaça, telecomando e outros componentes;
- componentes compatíveis aparecem primeiro como sugestão na configuração da venda;
- busca de produtos também encontra aplicações por montadora, modelo e versão;
- botão **Atualizar veículos online** usando a lista FIPE disponibilizada pela BrasilAPI, com cache diário e lista interna de segurança.

## Como aplicar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database`.
3. Extraia o ZIP por cima da pasta oficial.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

O `prisma db push` criará apenas uma nova tabela e campos opcionais. O pacote não contém o banco da loja.

## Teste recomendado

1. Cadastre uma lâmina com Chevrolet Cruze como aplicação sugerida.
2. Cadastre ou abra uma chave Cruze e confira se a lâmina aparece primeiro no modal da venda.
3. Na conta administrativa, abra **Base Geral de Produtos** e publique a chave.
4. Abra **Catálogo Geral**, clique em **Adicionar à minha loja** e confira o cadastro preenchido.
5. Abra **Gerar etiquetas**, selecione um produto com código de barras e use a pré-visualização de impressão do Windows.
6. Em **Veículos e listas**, clique em **Atualizar veículos online**.
