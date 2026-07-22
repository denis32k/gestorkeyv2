# Atualização 1.3.1

Esta atualização corrige os campos livres dos cadastros.

## Aplicar
1. Pare o GestorKey.
2. Extraia o pacote por cima da pasta oficial.
3. Confirme a substituição.
4. Inicie novamente.

Não há alteração no schema do banco e o arquivo `database/gestorkey.db` não faz parte do pacote.

## Novas regras
- Telefone: 10 ou 11 dígitos com DDD.
- CPF/CNPJ: máscara automática e validação dos dígitos.
- Moeda: duas casas decimais.
- Estoque: até três casas decimais.
- SKU: letras, números, ponto, barra, hífen e sublinhado.
