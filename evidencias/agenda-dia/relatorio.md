# QA — Parte B (agenda do dia)
Branch feat/agenda-e-conflito-de-horario @ 93ee791. `npm test` 20/20.

Evidência de tela: NÃO gravada (ferramentas do Playwright MCP não aparecem na sessão do QA). Verificado por curl na 3001 e leitura de `public/agenda.js` (usa `escapar()`).

| Critério | Resultado |
|---|---|
| B1 só do dia, ordenado | 200, 3 reservas de 04/12 por início; 05/12 devolve só a de 05/12 |
| B2 dia sem reservas | 200 `[]` (tela: "Nenhuma reserva neste dia: a sala está livre.") |
| B3 sala 99 / "abc" | 404 "Sala 99 não encontrada." |
| B4 data ausente / vazia / 04/12/2026 | 400 "Informe a data no formato AAAA-MM-DD." |

Pendência menor (não bloqueia): data com formato certo mas impossível (2026-13-45, 2026-02-30) devolve 200 `[]` em vez de 400.
Tela não conferida: troca de sala/data, atualização após reservar.
