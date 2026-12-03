# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [analista] Conflito = sobreposição estrita; fim = início é permitido; erro 409 com mensagem que diz o que fazer — vindo do pedido via team-lead.
- team-lead: reservas encostadas (fim = início) são permitidas; só sobreposição estrita bloqueia, por ser o uso comum e não ser conflito real.
- team-lead (premissa, a confirmar com o humano): permitir reserva no passado — o pedido não pede regra nova.
- team-lead (premissa): agenda sem `data` devolve 400 pedindo a data — previsível, a tela sempre envia.
- team-lead (premissa): agenda mostra só horários ocupados; a pessoa deduz o livre — não há expediente definido.
- team-lead (premissa): sem horário de funcionamento; qualquer horário do dia vale.
- team-lead (premissa): erro 409 cita só a primeira reserva em conflito (por início) — mensagem curta.
- team-lead: porta 3000 está com o Docker do usuário; ANTES roda na 3002 e DEPOIS na 3001, sem encerrar processo de terceiros.
- [ux] Agenda do dia: seletores são os campos Sala e Data do formulário, sem botão; só horários ocupados, textos exatos em `docs/revisao-ux.md` — a pessoa vê o que está ocupado antes de reservar, sem tela extra.
