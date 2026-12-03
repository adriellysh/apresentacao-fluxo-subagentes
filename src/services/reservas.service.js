// reservas.service.js
// Regras de negócio das reservas.
//
// A criação bloqueia reserva em horário ocupado (ErroConflito, 409); a agenda do dia fica em agenda.service.js.

const store = require('../store');
const { ErroConflito, ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

// Formato aceito para início/fim: "AAAA-MM-DDTHH:MM" (horário local, sem fuso).
const FORMATO_DATA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// ─────────────────────────────────────────────
// Consultas
// ─────────────────────────────────────────────

// Lista todas as reservas, ordenadas pelo horário de início.
function listarReservas() {
  return store
    .ler()
    .reservas.slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva.
// Não verifica conflito com outras reservas (ainda).
function validarDadosBasicos({ salaId, titulo, responsavel, inicio, fim }) {
  if (!salaId) throw new ErroValidacao('Informe a sala.');
  if (!titulo || !titulo.trim()) throw new ErroValidacao('Informe o título da reunião.');
  if (!responsavel || !responsavel.trim()) throw new ErroValidacao('Informe o responsável.');

  if (!FORMATO_DATA_HORA.test(inicio || '') || !FORMATO_DATA_HORA.test(fim || '')) {
    throw new ErroValidacao('Início e fim devem estar no formato AAAA-MM-DDTHH:MM.');
  }
  if (inicio.slice(0, 10) !== fim.slice(0, 10)) {
    throw new ErroValidacao('A reserva deve começar e terminar no mesmo dia.');
  }
  if (fim <= inicio) {
    throw new ErroValidacao('O horário de fim deve ser depois do início.');
  }
}

// Lança ErroConflito se a sala já tem reserva sobreposta ao horário pedido.
// Regra: ver docs/especificacao.md, Parte A, critérios 1 e 2 — só sobreposição estrita conflita;
// fim de uma reserva igual ao início de outra é permitido.
function validarConflito({ sala, inicio, fim, reservas }) {
  const reservaEmConflito = reservas
    .slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .find((r) => r.salaId === sala.id && inicio < r.fim && fim > r.inicio);
  if (!reservaEmConflito) return;

  throw new ErroConflito(
    `A ${sala.nome} já está reservada das ${reservaEmConflito.inicio.slice(11)} às ${reservaEmConflito.fim.slice(11)}. Escolha outro horário.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe

  const db = store.ler();
  validarConflito({ sala, inicio: dados.inicio, fim: dados.fim, reservas: db.reservas });
  const proximoId = db.reservas.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  const reserva = {
    id: proximoId,
    salaId: sala.id,
    titulo: dados.titulo.trim(),
    responsavel: dados.responsavel.trim(),
    inicio: dados.inicio,
    fim: dados.fim
  };

  db.reservas.push(reserva);
  store.salvar(db);
  return reserva;
}

module.exports = { criarReserva, listarReservas };
