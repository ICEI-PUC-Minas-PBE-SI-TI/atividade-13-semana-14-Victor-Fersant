const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'db', 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function lerReceitas() {
  const dados = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(dados);
}

function salvarReceitasArquivo(receitas) {
  fs.writeFileSync(DB_PATH, JSON.stringify(receitas, null, 2));
}

// READ - listar todas
app.get('/api/receitas', (req, res) => {
  res.json(lerReceitas());
});

// CREATE - adicionar
app.post('/api/receitas', (req, res) => {
  const receitas = lerReceitas();
  const novaReceita = {
    id: Date.now(),
    nome: req.body.nome,
    categoria: req.body.categoria,
    tempoPreparo: Number(req.body.tempoPreparo)
  };
  receitas.push(novaReceita);
  salvarReceitasArquivo(receitas);
  res.status(201).json(novaReceita);
});

// UPDATE - editar
app.put('/api/receitas/:id', (req, res) => {
  const receitas = lerReceitas();
  const id = Number(req.params.id);
  const index = receitas.findIndex(r => r.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Receita não encontrada' });
  }

  receitas[index] = {
    id,
    nome: req.body.nome,
    categoria: req.body.categoria,
    tempoPreparo: Number(req.body.tempoPreparo)
  };
  salvarReceitasArquivo(receitas);
  res.json(receitas[index]);
});

// DELETE - excluir
app.delete('/api/receitas/:id', (req, res) => {
  const receitas = lerReceitas();
  const id = Number(req.params.id);
  const novasReceitas = receitas.filter(r => r.id !== id);
  salvarReceitasArquivo(novasReceitas);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});