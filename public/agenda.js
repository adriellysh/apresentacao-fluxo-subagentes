// agenda.js
// Agenda do dia por sala: mostra os horários ocupados da sala e data escolhidas no formulário.
// Usa `api`, `escapar` e `elMensagem` de app.js (carregado antes).

const elAgenda = document.getElementById('agenda-do-dia');
const elSelectAgenda = document.querySelector('select[name="salaId"]');
const MENSAGEM_ERRO_AGENDA = 'Não foi possível carregar a agenda. Tente novamente.';
const elDataAgenda = document.querySelector('input[name="data"]');

// Monta o HTML de uma lista de reservas do dia (ou do aviso de dia livre).
function montarAgenda(reservas) {
  if (reservas.length === 0) {
    return '<p class="agenda-vazia">Nenhuma reserva neste dia: a sala está livre.</p>';
  }
  const itens = reservas
    .map(
      (r) => `
      <li class="horario-ocupado">
        ${r.inicio.slice(11)}–${r.fim.slice(11)} · ${escapar(r.titulo)} (${escapar(r.responsavel)})
      </li>`
    )
    .join('');
  return `<ul class="agenda-lista">${itens}</ul>`;
}

// Recarrega a agenda para a sala e a data atuais do formulário.
async function atualizarAgenda() {
  const salaId = elSelectAgenda.value;
  const data = elDataAgenda.value;
  if (!salaId || !data) {
    elAgenda.innerHTML =
      '<p class="agenda-vazia-inicial">Escolha a sala e a data para ver os horários ocupados.</p>';
    return;
  }

  elAgenda.innerHTML = '<p role="status">Carregando agenda...</p>';
  try {
    const reservas = await api(`/api/salas/${encodeURIComponent(salaId)}/agenda?data=${data}`);
    elAgenda.innerHTML = montarAgenda(reservas);
    // Limpa só o erro da própria agenda; não apaga "Reserva criada!" nem erro de reserva.
    if (elMensagem.textContent === MENSAGEM_ERRO_AGENDA) {
      elMensagem.textContent = '';
      elMensagem.className = '';
    }
  } catch (erro) {
    elAgenda.innerHTML = '';
    elMensagem.textContent = MENSAGEM_ERRO_AGENDA;
    elMensagem.className = 'erro';
  }
}

elSelectAgenda.addEventListener('change', atualizarAgenda);
elDataAgenda.addEventListener('change', atualizarAgenda);
atualizarAgenda();
