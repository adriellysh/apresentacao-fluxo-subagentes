# Contrato — conflito de horário e agenda do dia

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/services/reservas.service.js | Criação e validações, module.exports | dev-a | dev-b não mexe |
| src/erros.js | ErroConflito (409) | dev-a | só lê |
| src/services/agenda.service.js | arquivo novo | dev-b | dev-a só chama |
| src/routes/api.routes.js | rota GET /salas/:id/agenda | dev-b (EDITANDO/ok) | dev-a só lê |
| public/index.html, app.js, style.css | seção da agenda (dev-b); tratar 409 no submit (dev-a) | EDITANDO/ok | |

## Funções compartilhadas
- `listarAgendaDaSala(salaId, data)` → `[{ id, titulo, responsavel, inicio, fim }]` da sala no dia, ordenado por início. Lança 400 (data inválida) e 404 (sala). Escrita por dev-b.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, public/agenda.js
