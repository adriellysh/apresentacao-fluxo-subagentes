// conflito.test.js
// Testes da Parte A: bloqueio de reserva em horário já ocupado.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `conflito-teste-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

async function listarReservas() {
  return (await fetch(`${base}/reservas`)).json();
}

function reservaDas(inicio, fim, extras = {}) {
  return {
    salaId: 1,
    titulo: 'Planning',
    responsavel: 'Luiz',
    inicio: `2026-12-10T${inicio}`,
    fim: `2026-12-10T${fim}`,
    ...extras
  };
}

test('[Parte A, critério 1] dado Guaíba ocupada 09:00-10:00 quando reserva 09:30-10:30 então 409 e não grava', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('09:30', '10:30'));
  assert.equal(resposta.status, 409);
  assert.equal((await listarReservas()).length, 1);
});

test('[Parte A, critério 1] bloqueia reserva que termina no meio de outra', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('08:30', '09:30'));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva que contém outra', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('08:00', '11:00'));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva idêntica a outra', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('09:00', '10:00'));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 2] dado 09:00-10:00 quando reserva 10:00-11:00 então cria (201)', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('10:00', '11:00'));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 2] permite reserva que termina quando outra começa', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('08:00', '09:00'));
  assert.equal(resposta.status, 201);
});

test('permite o mesmo horário em outra sala', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('09:00', '10:00', { salaId: 2 }));
  assert.equal(resposta.status, 201);
});

test('permite o mesmo horário em outro dia', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar({
    ...reservaDas('09:00', '10:00'),
    inicio: '2026-12-11T09:00',
    fim: '2026-12-11T10:00'
  });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] 409 cita sala e horário ocupado e diz o que fazer', async () => {
  await reservar(reservaDas('09:00', '10:00'));
  const resposta = await reservar(reservaDas('09:30', '10:30'));
  const corpo = await resposta.json();
  assert.equal(
    corpo.erro,
    'A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário.'
  );
});
