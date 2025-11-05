const API_URL_BASE = 'http://localhost:5176/chamados';

const form = document.getElementById('chamadoForm');
const messageDiv = document.getElementById('message');
const tableBody = document.querySelector('#chamadosTable tbody');
const searchResultDiv = document.getElementById('searchResult');

async function searchChamadoById() {
    const id = document.getElementById('searchId').value;
    searchResultDiv.innerHTML = '';

    if (!id || id <= 0) {
        searchResultDiv.innerHTML = '<p style="color:red;">Por favor, insira um ID válido.</p>';
        return;
    }

    const url = `${API_URL_BASE}/${id}`;

    try {
        const response = await fetch(url);
        
        if (response.status === 200) {
            const chamado = await response.json();
            displaySearchResult(chamado);
        } else if (response.status === 404) {
            searchResultDiv.innerHTML = `<p style="color:#e74c3c;">Chamado #${id} não encontrado.</p>`;
        } else {
            throw new Error(`Erro: Status ${response.status}`);
        }
    } catch (error) {
        console.error('Erro na busca:', error);
        searchResultDiv.innerHTML = `<p style="color:red;">Erro na conexão: ${error.message}</p>`;
    }
}

function displaySearchResult(chamado) {
    const dataFormatada = new Date(chamado.dataAbertura).toLocaleDateString('pt-BR', {
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    searchResultDiv.innerHTML = `
        <p><strong>ID:</strong> ${chamado.id}</p>
        <p><strong>Título:</strong> ${chamado.titulo}</p>
        <p><strong>Status:</strong> <span class="status-${chamado.status.replace(/\s/g, '')}">${chamado.status}</span></p>
        <p><strong>Aberto em:</strong> ${dataFormatada}</p>
        <p><strong>Descrição:</strong> ${chamado.descricao.substring(0, 50)}...</p>
        <button class="btn-edit" style="margin-top:10px;" onclick="showEditModal(${JSON.stringify(chamado).replace(/"/g, '&quot;')})">Ver Detalhes/Editar</button>
    `;
}

async function fetchChamados() {
    try {
        const response = await fetch(API_URL_BASE);
        if (!response.ok) {
            throw new Error(`Erro de rede: Status ${response.status}`);
        }
        const chamados = await response.json();
        renderTable(chamados);
    } catch (error) {
        console.error('Erro ao carregar chamados:', error);
        showMessage('❌ Erro ao carregar chamados. Verifique a API.', 'error');
    }
}

function renderTable(chamados) {
    tableBody.innerHTML = ''; 
    
    chamados.forEach(chamado => {
        const row = tableBody.insertRow();
        
        row.insertCell().textContent = chamado.id;
        row.insertCell().textContent = chamado.titulo;

        const statusCell = row.insertCell();
        statusCell.textContent = chamado.status;
        statusCell.className = `status-${chamado.status.replace(/\s/g, '')}`; 

        const dataFormatada = new Date(chamado.dataAbertura).toLocaleDateString('pt-BR');
        row.insertCell().textContent = dataFormatada;

        const actionsCell = row.insertCell();
        
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Editar';
        editBtn.className = 'btn-edit';
        editBtn.onclick = () => showEditModal(chamado);
        actionsCell.appendChild(editBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Excluir';
        deleteBtn.className = 'btn-delete';
        deleteBtn.onclick = () => deleteChamado(chamado.id);
        actionsCell.appendChild(deleteBtn);
    });
}

form.addEventListener('submit', async function(event) {
    event.preventDefault();
    
    const data = {
        Titulo: document.getElementById('titulo').value,
        Descricao: document.getElementById('descricao').value
    };

    try {
        const response = await fetch(API_URL_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data), 
        });
        
        if (response.status === 201) {
            const chamadoCriado = await response.json();
            showMessage(`✅ Chamado #${chamadoCriado.id} registrado com sucesso!`, 'success');
            form.reset();
            fetchChamados(); 
        } else {
            const errorText = await response.text(); 
            throw new Error(`Erro: Status ${response.status}. Detalhes: ${errorText.substring(0, 100)}...`);
        }
    } catch (error) {
        console.error('Erro na requisição POST:', error);
        showMessage(`❌ Ocorreu um erro ao criar: ${error.message}`, 'error');
    }
});

function showEditModal(chamado) {
    document.getElementById('editModal').style.display = 'block';
    
    document.getElementById('editId').value = chamado.id;
    document.getElementById('editTitulo').value = chamado.titulo;
    document.getElementById('editDescricao').value = chamado.descricao;
    document.getElementById('editStatus').value = chamado.status;
    
    document.getElementById('editModal').style.display = 'block';
}

async function updateChamado() {
    const id = document.getElementById('editId').value;
    const url = `${API_URL_BASE}/${id}`;

    const data = {
        Id: parseInt(id),
        Titulo: document.getElementById('editTitulo').value,
        Descricao: document.getElementById('editDescricao').value,
        Status: document.getElementById('editStatus').value
    };

    try {
        const response = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        
        if (response.status === 204) { 
            showMessage(`✅ Chamado #${id} atualizado com sucesso!`, 'success');
            document.getElementById('editModal').style.display = 'none';
            fetchChamados();
            searchResultDiv.innerHTML = '';
        } else if (response.status === 404) {
             showMessage(`❌ Chamado #${id} não encontrado!`, 'error');
        } else {
            throw new Error(`Erro ao atualizar: Status ${response.status}`);
        }
    } catch (error) {
        console.error('Erro na requisição PUT:', error);
        showMessage(`❌ Ocorreu um erro ao atualizar: ${error.message}`, 'error');
    }
}

async function deleteChamado(id) {
    if (!confirm(`Tem certeza que deseja excluir o Chamado #${id}?`)) {
        return;
    }

    const url = `${API_URL_BASE}/${id}`;
    
    try {
        const response = await fetch(url, {
            method: 'DELETE',
        });
        
        if (response.ok) { 
            showMessage(`🗑️ Chamado #${id} excluído com sucesso!`, 'success');
            fetchChamados(); 
            searchResultDiv.innerHTML = '';
        } else if (response.status === 404) {
             showMessage(`❌ Chamado #${id} não encontrado!`, 'error');
        } else {
             throw new Error(`Erro ao excluir: Status ${response.status}`);
        }
    } catch (error) {
        console.error('Erro na requisição DELETE:', error);
        showMessage(`❌ Ocorreu um erro ao excluir: ${error.message}`, 'error');
    }
}

function showMessage(msg, type) {
    messageDiv.textContent = msg;
    messageDiv.className = ''; 
    messageDiv.classList.add('message', type); 
    messageDiv.style.display = 'block';
    setTimeout(() => { messageDiv.style.display = 'none'; }, 5000); 
}

document.addEventListener('DOMContentLoaded', fetchChamados);