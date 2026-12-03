# Revisão de UX — Reserva de Salas

Revisão pela leitura de `public/` e de `src/services/` (mensagens). Não rodei o app em 360px no navegador: o item de layout abaixo precisa de confirmação visual do QA.

## O que está bom
- Erro de conflito diz o que fazer: "A Sala X já está reservada das 09:00 às 10:00. Escolha outro horário."
- Agenda com texto exato, ordem cronológica (`agenda.service.js` ordena por início), `HH:MM` e escape de título e responsável.
- Estados vazio ("Nenhuma reserva neste dia: a sala está livre."), inicial e de carregamento com texto próprio.
- Itens ocupados com `horario-ocupado` e `var(--erro)`, sem cor solta.

## Necessários (bloqueiam o PR)
1. **Mensagem de erro antiga fica na tela.** Em `public/agenda.js`, após uma falha de carga, `#mensagem` mostra "Não foi possível carregar a agenda. Tente novamente." e continua visível quando a agenda carrega com sucesso. Dev: dev-b. Ajuste: na função `atualizarAgenda`, ao carregar com sucesso, limpar `elMensagem.textContent` e `elMensagem.className`.
2. **Campos Data, Início e Fim podem não caber em 360px.** `public/style.css`, classe `.linha`, usa 3 colunas `1fr`: sobra ~80px por campo, pouco para `input type="time"`. Dev: dev-a (dono do formulário). Ajuste: `.linha` em uma coluna abaixo de 400px, por exemplo `@media (max-width: 400px) { .linha { grid-template-columns: 1fr; } }`. QA: confirmar em 360px.

## Desejáveis (viram pendência)
1. A mensagem de erro da agenda aparece acima, no bloco do formulário; quem olha a agenda não a vê. Sugestão: também mostrar "Não foi possível carregar a agenda. Tente novamente." dentro de `#agenda-do-dia`.
2. Trocar sala ou data rápido pode deixar a resposta antiga sobrescrever a atual. Sugestão: ignorar respostas que não correspondem à sala e data atuais.
3. Depois de "Reservar", `elForm.reset()` limpa sala e data, e a agenda volta ao aviso inicial. Sugestão: manter sala e data e atualizar a agenda, para a pessoa ver a reserva que acabou de fazer.
