// agenda.service.js
// Consulta da agenda do dia por sala. Só lê; quem grava reservas é o reservas.service.

const store = require('../store');
const { ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

// Devolve as reservas da sala no dia (AAAA-MM-DD), ordenadas pelo início.
// Regra: ver docs/especificacao.md, Parte B, critérios 1 a 4.
function listarAgendaDaSala(salaId, data) {
  if (!FORMATO_DATA.test(data || '')) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  }
  const sala = buscarSala(salaId); // lança 404 se a sala não existe

  return store
    .ler()
    .reservas.filter((r) => r.salaId === sala.id && r.inicio.slice(0, 10) === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .map(({ id, titulo, responsavel, inicio, fim }) => ({ id, titulo, responsavel, inicio, fim }));
}

module.exports = { listarAgendaDaSala };
