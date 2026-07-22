# Atualização GestorKey 1.5.9

## O que entra

- botão **Criar produto na base** na administração GestorKey;
- criação, teste e publicação em uma única etapa;
- publicação automática dos componentes usados por uma chave composta;
- vínculo exato entre produto principal e componentes do Catálogo Geral;
- importação assistida quando a loja ainda não possui lâmina, bateria, transponder ou outro componente;
- cadastro do componente faltante sem sair do modal da chave;
- entrada rápida de estoque quando o componente já existe, mas está zerado;
- segunda compatibilidade reutiliza automaticamente a montadora da linha anterior;
- nenhuma alteração na estrutura do banco.

## Como aplicar

1. Execute `Parar GestorKey.bat`.
2. Faça uma cópia da pasta `database`.
3. Extraia o ZIP por cima da pasta oficial.
4. Confirme a substituição dos arquivos.
5. Execute `Iniciar GestorKey.bat`.

## Observação sobre produtos já publicados

Produtos publicados antes desta versão não possuem a identificação exata dos componentes na Base Geral. Abra **Base Geral de Produtos** e clique em **Atualizar na base** nos produtos compostos que deseja testar.

## Teste recomendado

1. Publique uma lâmina e uma bateria.
2. Publique uma chave canivete configurada com esses componentes.
3. Em uma loja sem esses itens, abra o Catálogo Geral e adicione a chave.
4. Use **Adicionar agora** nos componentes ausentes.
5. Informe custo, preço e estoque sem fechar o cadastro da chave.
6. Salve a chave e confira a composição no cadastro e na venda.
