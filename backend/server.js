const express = require('express');
const session = require('express-session');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const db = require('./database');
const swaggerDocument = require('./swagger');

const app = express();
const PORT = process.env.PORT || 3000;
const HORARIOS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const STATUS_VALIDOS = ['Agendado', 'Em atendimento', 'Finalizado', 'Cancelado'];

app.use(express.json());
app.use(session({ secret: 'meupet-agenda-sessao', resave: false, saveUninitialized: false, cookie: { maxAge: 8 * 60 * 60 * 1000 } }));
app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function requiresAuth(req, res, next) {
  if (!req.session.loggedIn) return res.status(401).json({ message: 'Sessão expirada. Faça login novamente.' });
  next();
}

function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function validateAppointment(data) {
  const required = ['tutor', 'telefone', 'pet', 'especie', 'porte', 'servico', 'data', 'hora', 'leva_busca', 'status'];
  if (required.some((field) => !String(data[field] || '').trim())) return 'Preencha todos os campos obrigatórios.';
  if (data.data < today()) return 'Não é permitido criar agendamentos em datas passadas.';
  if (!HORARIOS.includes(data.hora)) return 'Selecione um horário disponível da agenda.';
  if (!STATUS_VALIDOS.includes(data.status)) return 'Status inválido.';
  if (data.leva_busca === 'Sim' && !String(data.endereco || '').trim()) return 'Informe o endereço para o serviço de leva e busca.';
  return null;
}

app.post('/api/login', (req, res) => {
  const { usuario, senha } = req.body;
  if (usuario === 'estrela' && senha === '123456') {
    req.session.loggedIn = true;
    return res.json({ message: 'Login realizado com sucesso.' });
  }
  return res.status(401).json({ message: 'Usuário ou senha incorretos.' });
});

app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ message: 'Sessão encerrada.' })));
app.get('/api/session', (req, res) => res.json({ loggedIn: Boolean(req.session.loggedIn) }));

app.get('/api/agendamentos', requiresAuth, (req, res) => {
  const { data, busca = '' } = req.query;
  let sql = 'SELECT * FROM agendamentos';
  const params = [];
  const conditions = [];
  if (data) { conditions.push('data = ?'); params.push(data); }
  if (busca.trim()) { conditions.push('(LOWER(tutor) LIKE ? OR LOWER(pet) LIKE ?)'); params.push(`%${busca.toLowerCase()}%`, `%${busca.toLowerCase()}%`); }
  if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`;
  sql += ' ORDER BY data, hora';
  db.all(sql, params, (error, rows) => error ? res.status(500).json({ message: 'Não foi possível consultar os agendamentos.' }) : res.json(rows));
});

app.post('/api/agendamentos', requiresAuth, (req, res) => {
  const error = validateAppointment(req.body);
  if (error) return res.status(400).json({ message: error });
  const a = req.body;
  const sql = `INSERT INTO agendamentos (tutor, telefone, pet, especie, porte, servico, data, hora, leva_busca, endereco, observacoes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  db.run(sql, [a.tutor.trim(), a.telefone.trim(), a.pet.trim(), a.especie, a.porte, a.servico, a.data, a.hora, a.leva_busca, a.endereco?.trim() || '', a.observacoes?.trim() || '', a.status], function (dbError) {
    if (dbError) return res.status(dbError.code === 'SQLITE_CONSTRAINT' ? 409 : 500).json({ message: dbError.code === 'SQLITE_CONSTRAINT' ? 'Este horário já possui um agendamento.' : 'Não foi possível salvar o agendamento.' });
    res.status(201).json({ id: this.lastID });
  });
});

app.put('/api/agendamentos/:id', requiresAuth, (req, res) => {
  const error = validateAppointment(req.body);
  if (error) return res.status(400).json({ message: error });
  const a = req.body;
  const sql = `UPDATE agendamentos SET tutor=?, telefone=?, pet=?, especie=?, porte=?, servico=?, data=?, hora=?, leva_busca=?, endereco=?, observacoes=?, status=? WHERE id=?`;
  db.run(sql, [a.tutor.trim(), a.telefone.trim(), a.pet.trim(), a.especie, a.porte, a.servico, a.data, a.hora, a.leva_busca, a.endereco?.trim() || '', a.observacoes?.trim() || '', a.status, req.params.id], function (dbError) {
    if (dbError) return res.status(dbError.code === 'SQLITE_CONSTRAINT' ? 409 : 500).json({ message: dbError.code === 'SQLITE_CONSTRAINT' ? 'Este horário já possui um agendamento.' : 'Não foi possível atualizar o agendamento.' });
    if (!this.changes) return res.status(404).json({ message: 'Agendamento não encontrado.' });
    res.json({ message: 'Agendamento atualizado.' });
  });
});

app.delete('/api/agendamentos/:id', requiresAuth, (req, res) => {
  db.run('DELETE FROM agendamentos WHERE id = ?', [req.params.id], function (error) {
    if (error) return res.status(500).json({ message: 'Não foi possível excluir o agendamento.' });
    if (!this.changes) return res.status(404).json({ message: 'Agendamento não encontrado.' });
    res.json({ message: 'Agendamento excluído.' });
  });
});

app.listen(PORT, () => console.log(`MeuPet Agenda disponível em http://localhost:${PORT}`));
