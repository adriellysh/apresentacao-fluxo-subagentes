// agenda.test.js
// Testes da Parte B: agenda do dia por sala.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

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

// Grava reservas direto no banco, para não depender das regras de criação.
function gravarReservas(reservas) {
  const db = store.ler();
  db.reservas = reservas.map((r, indice) => ({ id: indice + 1, responsavel: 'Luiz', ...r }));
  store.salvar(db);
}

function consultarAgenda(salaId, consulta) {
  return fetch(`${base}/salas/${salaId}/agenda${consulta}`);
}

test('[Parte B, critério 1] dado reservas em dias diferentes quando consulta o dia então volta só as do dia, ordenadas', async () => {
  gravarReservas([
    { salaId: 1, titulo: 'Tarde', inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00' },
    { salaId: 1, titulo: 'Manhã', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' },
    { salaId: 1, titulo: 'Outro dia', inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' },
    { salaId: 2, titulo: 'Outra sala', inicio: '2026-12-10T11:00', fim: '2026-12-10T12:00' }
  ]);

  const resposta = await consultarAgenda(1, '?data=2026-12-10');
  const agenda = await resposta.json();

  assert.equal(resposta.status, 200);
  assert.deepEqual(agenda.map((r) => r.titulo), ['Manhã', 'Tarde']);
});

test('[Parte B, critério 2] dado sala sem reservas no dia quando consulta então volta lista vazia', async () => {
  const resposta = await consultarAgenda(1, '?data=2026-12-12');

  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('[Parte B, critério 3] dado sala inexistente quando consulta a agenda então responde 404 em português', async () => {
  const resposta = await consultarAgenda(99, '?data=2026-12-10');
  const corpo = await resposta.json();

  assert.equal(resposta.status, 404);
  assert.match(corpo.erro, /Sala 99 não encontrada/);
});

test('[Parte B, critério 4] dado data ausente quando consulta a agenda então responde 400 pedindo o formato', async () => {
  const resposta = await consultarAgenda(1, '');
  const corpo = await resposta.json();

  assert.equal(resposta.status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});

test('[Parte B, critério 4] dado data fora do formato quando consulta a agenda então responde 400', async () => {
  const resposta = await consultarAgenda(1, '?data=10/12/2026');

  assert.equal(resposta.status, 400);
});
