# Atualização 1.5.6 — Administração, cadastro rápido, fotos e código de barras

## Antes de atualizar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database` por segurança.
3. Extraia o ZIP sobre a pasta oficial do GestorKey.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

O iniciador executará `prisma db push` e acrescentará os campos de foto e código de barras aos produtos. O pacote não contém o banco `gestorkey.db`.

## Teste do menu administrativo

1. Entre com a conta `deniin@live.com`.
2. Recarregue a sessão ou saia e entre novamente.
3. Confirme a seção **Administração GestorKey** no fim do menu lateral.
4. Abra **Painel central**, **Base técnica GestorKey** e **Sugestões de correção**.
5. Confirme que esse menu não aparece em uma conta comum.

A lista de contas administrativas pode ser alterada no arquivo `.env` usando `PLATFORM_ADMIN_EMAILS`, separando vários e-mails por vírgula.

## Teste do cadastro rápido

1. Abra **Consulta técnica** ou o cadastro de um produto com veículos compatíveis.
2. Clique no campo de montadora e pesquise uma marca da lista.
3. Escolha a montadora e pesquise um modelo correspondente.
4. Escolha uma frequência comum ou digite uma diferente.
5. Confirme que as informações de geração são tratadas apenas como referência técnica.
6. Confira o campo **Segurança necessária**, sem as antigas opções redundantes.

## Teste de foto e código de barras

1. Abra um produto e escolha **Adicionar foto**.
2. Selecione JPG, PNG ou WEBP.
3. Informe ou leia um código de barras.
4. Salve e confirme a foto e o código na lista de produtos.
5. Abra **Vendas**, deixe o cursor na busca e leia o código com um leitor USB.
6. O leitor deve preencher o código e enviar Enter; o produto correspondente deve ser aberto ou adicionado.

A imagem é reduzida antes de ser salva para evitar arquivos excessivamente pesados.

## Teste do menu em notebook

1. Reduza a altura da janela ou teste em um notebook.
2. Confirme que cabeçalho e usuário continuam acessíveis.
3. Role apenas a área dos menus para alcançar todos os módulos.
4. Confirme que a página principal não fica presa ao rolar o menu.

## Alterações no banco

A tabela `Product` recebeu:

- `barcode`: código de barras único por empresa;
- `imageData`: foto comprimida do produto.

Não há exclusão ou substituição de clientes, produtos, estoque, pedidos ou informações técnicas existentes.
