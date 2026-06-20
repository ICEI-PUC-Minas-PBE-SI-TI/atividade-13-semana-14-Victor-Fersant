//Receitas
const API_URL = '/api/receitas';

async function carregarReceitas() {
    const resposta = await fetch(API_URL);
    return await resposta.json();
}

async function adicionarReceita(receita) {
    await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receita)
    });
}

async function atualizarReceita(id, dadosNovos) {
    await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosNovos)
    });
}

async function excluirReceita(id) {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
}

//CRUD
function iniciarCrud() {
    const form = document.getElementById('form-receita');
    const tabelaCorpo = document.getElementById('tabela-corpo');
    const inputId = document.getElementById('receita-id');
    const inputNome = document.getElementById('nome');
    const inputCategoria = document.getElementById('categoria');
    const inputTempo = document.getElementById('tempoPreparo');
    const btnSalvar = document.getElementById('btn-salvar');
    const btnCancelar = document.getElementById('btn-cancelar');
    const formTitulo = document.getElementById('form-titulo');

    async function renderizarTabela() {
        const receitas = await carregarReceitas();
        tabelaCorpo.innerHTML = '';

        receitas.forEach(receita => {
            const linha = document.createElement('tr');
            linha.innerHTML = `
        <td>${receita.nome}</td>
        <td>${receita.categoria}</td>
        <td>${receita.tempoPreparo}</td>
        <td>
          <button onclick="prepararEdicao(${receita.id})">Editar</button>
          <button onclick="removerReceita(${receita.id})">Excluir</button>
        </td>
      `;
            tabelaCorpo.appendChild(linha);
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const dadosReceita = {
            nome: inputNome.value,
            categoria: inputCategoria.value,
            tempoPreparo: Number(inputTempo.value)
        };

        if (inputId.value) {
            await atualizarReceita(Number(inputId.value), dadosReceita);
        } else {
            await adicionarReceita(dadosReceita);
        }

        resetarFormulario();
        await renderizarTabela();
    });

    window.prepararEdicao = async function (id) {
        const receitas = await carregarReceitas();
        const receita = receitas.find(r => r.id === id);

        inputId.value = receita.id;
        inputNome.value = receita.nome;
        inputCategoria.value = receita.categoria;
        inputTempo.value = receita.tempoPreparo;

        formTitulo.textContent = 'Editar Receita';
        btnSalvar.textContent = 'Salvar Edição';
        btnCancelar.style.display = 'inline-block';
    };

    window.removerReceita = async function (id) {
        if (confirm('Tem certeza que deseja excluir essa receita?')) {
            await excluirReceita(id);
            await renderizarTabela();
        }
    };

    function resetarFormulario() {
        form.reset();
        inputId.value = '';
        formTitulo.textContent = 'Nova Receita';
        btnSalvar.textContent = 'Adicionar';
        btnCancelar.style.display = 'none';
    }

    btnCancelar.addEventListener('click', resetarFormulario);

    renderizarTabela();
}

//Gráficos
function gerarDadosPizza(receitas) {
    const contagem = {};
    receitas.forEach(r => {
        contagem[r.categoria] = (contagem[r.categoria] || 0) + 1;
    });
    return { labels: Object.keys(contagem), valores: Object.values(contagem) };
}

function gerarDadosBarras(receitas) {
    const faixas = { "Até 30 min": 0, "31 a 60 min": 0, "1h a 1h30": 0, "Mais de 1h30": 0 };
    receitas.forEach(r => {
        const t = r.tempoPreparo;
        if (t <= 30) faixas["Até 30 min"]++;
        else if (t <= 60) faixas["31 a 60 min"]++;
        else if (t <= 90) faixas["1h a 1h30"]++;
        else faixas["Mais de 1h30"]++;
    });
    return { labels: Object.keys(faixas), valores: Object.values(faixas) };
}

async function iniciarGraficos() {
    const receitas = await carregarReceitas();

    const dadosPizza = gerarDadosPizza(receitas);
    new Chart(document.getElementById('graficoPizza').getContext('2d'), {
        type: 'pie',
        data: {
            labels: dadosPizza.labels,
            datasets: [{
                data: dadosPizza.valores,
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Distribuição por Categoria' },
                legend: { position: 'bottom' }
            }
        }
    });

    const dadosBarras = gerarDadosBarras(receitas);
    new Chart(document.getElementById('graficoBarras').getContext('2d'), {
        type: 'bar',
        data: {
            labels: dadosBarras.labels,
            datasets: [{
                label: 'Quantidade de receitas',
                data: dadosBarras.valores,
                backgroundColor: '#36A2EB'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Tempo de Preparo' },
                legend: { display: false }
            },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
}

if (document.getElementById('form-receita')) {
    iniciarCrud();
}

if (document.getElementById('graficoPizza')) {
    iniciarGraficos();
}