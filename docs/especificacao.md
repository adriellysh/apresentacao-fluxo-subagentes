# Especificação — conflito de horário e agenda do dia

## 1. Objetivo
Impedir que a mesma sala seja reservada duas vezes em horários que se sobrepõem (Parte A)
e permitir ver a agenda do dia de cada sala para escolher um horário livre (Parte B).

## 2. Partes independentes

### Parte A — Bloqueio de conflito (dev-a)
Arquivos: `src/services/reservas.service.js` (seção "Criação e validações"), `src/erros.js` (novo `ErroConflito`, status 409), `tests/`.
Regra do pedido: sobreposição estrita; reservas encostadas (fim = início) são permitidas. Conflito só na mesma sala e mesma data.
- **A1** Dado a Sala Guaíba reservada de 09:00 às 10:00 em 10/12, Quando alguém reserva a Sala Guaíba de 09:30 às 10:30 no mesmo dia, Então a API responde 409 e a reserva não é gravada.
- **A2** Dado a Sala Guaíba reservada de 09:00 às 10:00 em 10/12, Quando alguém reserva a Sala Guaíba de 10:00 às 11:00, Então a reserva é criada (201).
- **A3** Dado o mesmo cenário, Quando o 409 é devolvido, Então a mensagem cita sala e horário ocupado e diz o que fazer, ex.: "A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário."

### Parte B — Agenda do dia por sala (dev-b)
Arquivos: `src/services/reservas.service.js` (seção "Consultas"), `src/routes/api.routes.js`, `public/` (tela), `tests/`.
Contrato sugerido: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` → 200 `[{ id, titulo, responsavel, inicio, fim }]` só da sala e do dia, ordenado por início.
- **B1** Dado a Sala Guaíba com reservas às 14:00 e às 09:00 em 10/12 e outra em 11/12, Quando se consulta a agenda da Sala Guaíba de 10/12, Então voltam só as duas de 10/12, a das 09:00 primeiro.
- **B2** Dado uma sala sem reservas em 12/12, Quando se consulta a agenda desse dia, Então volta lista vazia (200) e a tela mostra que o dia está livre.
- **B3** Dado uma sala inexistente (id 99), Quando se consulta a agenda, Então a API responde 404 com mensagem em português.
- **B4** Dado `data` ausente ou fora do formato AAAA-MM-DD, Quando se consulta a agenda, Então a API responde 400 pedindo a data no formato correto.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em criação, B em consultas — editar com `EDITANDO` / `LIBERADO`; `module.exports` é compartilhado.
- Função de A "reservas da sala no dia" pode ser a mesma que B usa na agenda: combinar no contrato de arquivo quem escreve (sugestão: B escreve `listarAgendaDaSala`, A reaproveita).
- `src/erros.js` (só A) e `public/` (só B).

## 4. Dúvidas resolvidas (decisão do team-lead, ver docs/decisoes.md)
1. Reserva no passado: permitida (sem regra nova).
2. Data da agenda omitida: 400 (B4).
3. Agenda mostra só horários ocupados.
4. Não há horário de funcionamento: qualquer horário do dia vale.
5. Mensagem do 409 cita só a primeira reserva em conflito (por início).

Dúvidas em aberto: nenhuma.
