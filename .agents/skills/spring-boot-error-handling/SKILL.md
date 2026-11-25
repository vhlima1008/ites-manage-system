---
name: spring-boot-error-handling
description: Ao tratar erros de negócio ou infraestrutura, preserve contratos e causas sem expor detalhes internos.
---

# Tratamento de erros

## Quando usar
Ao criar ou alterar validações, exceções, status HTTP, respostas de erro, logs ou recuperação de falhas.

## Procedimento
1. Identifique como o domínio afetado representa erros hoje.
2. Separe entrada inválida, ausência de recurso, falta de autorização, conflito e falha interna.
3. Preserve o contrato observado por clientes e testes.
4. Registre contexto suficiente para diagnóstico sem incluir dados sensíveis.

## Regras
- Use exceções e respostas específicas para falhas conhecidas.
- Reutilize o tratamento existente. O domínio de autenticação possui `AuthProblemHandler`; outras áreas também usam `ResponseStatusException`. Não suponha que todos os erros passem por um único handler.
- Crie um `@RestControllerAdvice` compartilhado apenas quando houver contrato comum real e compatibilidade planejada.
- Não exponha stack trace, SQL, tokens, credenciais ou dados pessoais em respostas.
- Não capture exceções genericamente para retornar sucesso, `null` ou uma mensagem que esconda a causa.
- Evite tratar como erro recuperável uma violação que indique defeito de programação.

## Critérios de conclusão
Quando a tarefa pedir validação, confira os status e formatos esperados para entrada inválida, recurso inexistente, falta de acesso, conflito e falha inesperada.
