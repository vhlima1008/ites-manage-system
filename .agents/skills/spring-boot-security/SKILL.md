---
name: spring-boot-security
description: Ao alterar identidade, concessões ou dados sensíveis, preserve os mecanismos de segurança atuais e valide o acesso no servidor.
---

# Autenticação e autorização

## Quando usar
Ao alterar login, sessões, tokens, papéis, concessões, escopos de organização/projeto, dados pessoais ou endpoints protegidos.

## Procedimento
1. Leia a configuração atual de Spring Security e os fluxos de autenticação de navegador/API.
2. Localize o serviço de autorização e permissões do domínio afetado.
3. Verifique titularidade, escopo, revogação, expiração, CSRF e exposição de dados conforme o mecanismo existente.
4. Mantenha a mudança compatível e valide acesso anônimo, autorizado e proibido quando a tarefa solicitar.

## Regras
- Preserve o fluxo atual de autenticação e a integração entre navegador e API; não introduza um esquema paralelo de sessão ou token.
- Aplique autorização de menor privilégio no servidor em cada operação protegida.
- Não use afiliação a organização como concessão administrativa implícita.
- Não registre senhas, tokens, códigos de recuperação ou segredos.
- Preserve hashing de senha, rotação/expiração de credenciais e proteção de cookies/tokens da implementação atual.
- Avalie CSRF e CORS em relação ao mecanismo de credenciais e aos origins configurados; não desabilite controles indiscriminadamente.
- Não trate elementos ocultos na interface como controle de segurança.

## Critérios de conclusão
Ao validar, cubra identidade anônima, concessão necessária, negação, titularidade e escopo de recursos relevantes. Não declare um cenário verificado sem executá-lo.
