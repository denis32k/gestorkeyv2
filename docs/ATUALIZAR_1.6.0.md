# Atualização GestorKey 1.6.0

## Base Geral separada da Loja Demo

A administração da Base Geral agora mostra somente os produtos centrais publicados. Os produtos comuns e o estoque da Loja Demo não aparecem mais nessa página.

Ao criar um produto diretamente na Base Geral, ele também permanece na Loja Demo para teste imediato. Isso é proposital durante o desenvolvimento.

## Ações em massa

A Base Geral ganhou:

- seleção por produto;
- seleção da página atual;
- seleção de todos os resultados filtrados;
- reativação em massa;
- ocultação em massa;
- exclusão em massa;
- paginação com 50, 100 ou 200 produtos.

Excluir um produto remove somente o registro da Base Geral. Produtos já adicionados por lojistas, estoque, preços, vendas e histórico não são apagados. O vínculo com a base é apenas desligado.

## Loja Demo temporária

No Painel central da administração existem dois botões temporários:

- **Preparar Loja Demo**: renomeia a empresa, importa produtos ativos da Base Geral, repõe itens sem estoque e cria dados mínimos de demonstração;
- **Testar se está tudo certo**: executa uma verificação rápida do banco, catálogo, composições, estoque, códigos e fluxo mínimo.

Essas ferramentas são exclusivas do superusuário e podem ser removidas depois sem alterar os módulos dos clientes.

## Banco de dados

Esta atualização não muda a estrutura do banco de dados.
