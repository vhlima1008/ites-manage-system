---
name: spring-boot-rest-api
description: Ao implementar endpoints HTTP, preserve semântica, autorização e respostas consistentes com os contratos da aplicação.
---

# Contratos HTTP e REST

## Quando usar
Ao criar ou alterar controllers, rotas, parâmetros, payloads, respostas e documentação OpenAPI.

## Procedimento
1. Localize a rota, DTO e padrão de erro equivalente no mesmo domínio.
2. Defina contrato, autenticação, autorização e escopo dos dados.
3. Implemente a menor mudança compatível com consumidores existentes.
4. Valide status, headers, corpo e autorização conforme a tarefa e o risco.

## Regras
- Prefira nomes de recursos e métodos HTTP coerentes com as rotas já publicadas.
- Use códigos HTTP de acordo com o contrato do projeto; não altere status ou formato de erro apenas por preferência.
- Mantenha controllers na fronteira HTTP e delegue regras de domínio à camada adequada.
- Use DTOs ou records de contrato; não devolva diretamente linhas, mapas ou modelos internos de persistência quando isso expuser detalhes não intencionais.
- Defina ordenação e paginação para coleções que possam crescer.
- Preserve autorização no backend mesmo quando a interface oculta uma ação.
- Documente contratos com OpenAPI quando disponível no projeto.

## Critérios de conclusão
Quando a tarefa pedir validação, verifique status, headers, corpo, compatibilidade retroativa, escopo de acesso e casos de erro relevantes.
