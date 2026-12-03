# QA — Parte A (conflito de horário)
Branch feat/agenda-e-conflito-de-horario @ 81cc4de. `npm test` 20/20.

Evidência de tela: NÃO gravada (MCP do Playwright indisponível). Verificado por curl na porta 3001.

| Caso | Resultado |
|---|---|
| A1 09:30–10:30 na Guaíba (ocupada 09–10) | 409, não grava |
| Contida, contém, idêntica | 409 |
| A2 encostada antes (08–09) e depois (11–12) | 201 |
| Outra sala / outro dia no mesmo horário | 201 |
| A3 mensagem | "A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário." |

Critérios: A1 ok · A2 ok · A3 ok (todos com teste em tests/conflito.test.js).

Pendência menor (não bloqueia): o comentário de cabeçalho de `src/services/reservas.service.js` ainda diz "Hoje o sistema NÃO impede duas reservas no mesmo horário".
