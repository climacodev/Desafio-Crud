const API_BASE_URL = '/api/usuarios';

let currentPage = 0;
let pageSize = 10;
let sortField = 'id';
let sortDirection = 'asc';
let usuarioParaExcluir = null;
let editMode = false;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    configurarFormulario();
    configurarFiltros();
    atualizarIndicadoresOrdenacao();
    carregarUsuarios();
});

// Configurar formulário
function configurarFormulario() {
    const form = document.getElementById('usuario-form');
    const cancelBtn = document.getElementById('cancel-btn');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        salvarUsuario();
    });

    cancelBtn.addEventListener('click', function() {
        cancelarEdicao();
    });
}

// Configurar filtros
function configurarFiltros() {
    // Configurar cliques nos cabeçalhos das colunas
    document.querySelectorAll('.sortable').forEach(header => {
        header.addEventListener('click', function() {
            const field = this.getAttribute('data-field');
            ordenarPor(field);
        });
    });

    document.getElementById('page-size').addEventListener('change', function() {
        pageSize = parseInt(this.value);
        currentPage = 0;
        carregarUsuarios();
    });
}

// Ordenar por campo
function ordenarPor(field) {
    if (sortField === field) {
        // Se já está ordenando por este campo, inverte a direção
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        // Novo campo, começa com ascendente
        sortField = field;
        sortDirection = 'asc';
    }
    currentPage = 0;
    atualizarIndicadoresOrdenacao();
    carregarUsuarios();
}

// Atualizar indicadores visuais de ordenação
function atualizarIndicadoresOrdenacao() {
    document.querySelectorAll('.sortable').forEach(header => {
        const indicator = header.querySelector('.sort-indicator');
        const field = header.getAttribute('data-field');
        
        if (field === sortField) {
            indicator.textContent = sortDirection === 'asc' ? ' ▲' : ' ▼';
            indicator.style.opacity = '1';
        } else {
            indicator.textContent = ' ↕';
            indicator.style.opacity = '0.3';
        }
    });
}

// Carregar usuários
async function carregarUsuarios() {
    const loading = document.getElementById('loading');
    const errorMessage = document.getElementById('error-message');
    const tbody = document.getElementById('usuarios-tbody');

    loading.style.display = 'block';
    errorMessage.style.display = 'none';
    tbody.innerHTML = '';

    try {
        const url = `${API_BASE_URL}?page=${currentPage}&size=${pageSize}&sort=${sortField},${sortDirection}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Erro ao carregar usuários');
        }

        const data = await response.json();
        exibirUsuarios(data.content);
        exibirPaginacao(data);
        atualizarIndicadoresOrdenacao();
    } catch (error) {
        errorMessage.textContent = 'Erro ao carregar usuários: ' + error.message;
        errorMessage.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

// Exibir usuários na tabela
function exibirUsuarios(usuarios) {
    const tbody = document.getElementById('usuarios-tbody');

    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px;">Nenhum usuário encontrado</td></tr>';
        return;
    }

    tbody.innerHTML = usuarios.map(usuario => `
        <tr>
            <td>${usuario.id}</td>
            <td>${usuario.nome}</td>
            <td>${usuario.email}</td>
            <td>${formatarData(usuario.dataCriacao)}</td>
            <td class="actions-cell">
                <button class="btn btn-edit" onclick="editarUsuario(${usuario.id})">✏️ Editar</button>
                <button class="btn btn-delete" onclick="solicitarExclusao(${usuario.id}, '${usuario.nome}')">🗑️ Excluir</button>
            </td>
        </tr>
    `).join('');
}

// Exibir paginação
function exibirPaginacao(data) {
    const pagination = document.getElementById('pagination');
    
    if (data.totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    const buttons = [];
    
    // Botão Anterior
    buttons.push(`
        <button ${data.first ? 'disabled' : ''} onclick="irParaPagina(${currentPage - 1})">
            ← Anterior
        </button>
    `);

    // Informação da página
    buttons.push(`
        <span class="page-info">
            Página ${currentPage + 1} de ${data.totalPages} (${data.totalElements} total)
        </span>
    `);

    // Botão Próximo
    buttons.push(`
        <button ${data.last ? 'disabled' : ''} onclick="irParaPagina(${currentPage + 1})">
            Próxima →
        </button>
    `);

    pagination.innerHTML = buttons.join('');
}

// Ir para página
function irParaPagina(page) {
    currentPage = page;
    carregarUsuarios();
}

// Salvar usuário (criar ou atualizar)
async function salvarUsuario() {
    const form = document.getElementById('usuario-form');
    const formData = new FormData(form);
    const usuarioId = document.getElementById('usuario-id').value;

    const usuario = {
        nome: formData.get('nome'),
        email: formData.get('email')
    };

    // Validação básica
    if (!usuario.nome || usuario.nome.trim().length < 2) {
        mostrarErro('nome', 'Nome deve ter pelo menos 2 caracteres');
        return;
    }

    if (!usuario.email || !isValidEmail(usuario.email)) {
        mostrarErro('email', 'Email inválido');
        return;
    }

    limparErros();

    try {
        const url = usuarioId ? `${API_BASE_URL}/${usuarioId}` : API_BASE_URL;
        const method = usuarioId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(usuario)
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 400 && data.errors) {
                // Erros de validação
                Object.keys(data.errors).forEach(field => {
                    mostrarErro(field, data.errors[field]);
                });
            } else {
                mostrarMensagemErro(data.message || 'Erro ao salvar usuário');
            }
            return;
        }

        mostrarMensagemSucesso(usuarioId ? 'Usuário atualizado com sucesso!' : 'Usuário criado com sucesso!');
        form.reset();
        cancelarEdicao();
        carregarUsuarios();
    } catch (error) {
        mostrarMensagemErro('Erro ao salvar usuário: ' + error.message);
    }
}

// Editar usuário
async function editarUsuario(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) {
            throw new Error('Erro ao carregar usuário');
        }

        const usuario = await response.json();
        
        document.getElementById('usuario-id').value = usuario.id;
        document.getElementById('nome').value = usuario.nome;
        document.getElementById('email').value = usuario.email;
        
        document.getElementById('form-title').textContent = '✏️ Editar Usuário';
        document.getElementById('submit-btn').textContent = 'Atualizar Usuário';
        document.getElementById('cancel-btn').style.display = 'inline-block';
        
        editMode = true;
        
        // Scroll para o formulário
        document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        mostrarMensagemErro('Erro ao carregar usuário: ' + error.message);
    }
}

// Cancelar edição
function cancelarEdicao() {
    document.getElementById('usuario-form').reset();
    document.getElementById('usuario-id').value = '';
    document.getElementById('form-title').textContent = '➕ Criar Novo Usuário';
    document.getElementById('submit-btn').textContent = 'Criar Usuário';
    document.getElementById('cancel-btn').style.display = 'none';
    limparErros();
    editMode = false;
}

// Solicitar exclusão
function solicitarExclusao(id, nome) {
    usuarioParaExcluir = id;
    const modal = document.getElementById('confirm-modal');
    const modalContent = modal.querySelector('p');
    modalContent.textContent = `Tem certeza que deseja excluir o usuário "${nome}"?`;
    modal.classList.add('show');
}

// Confirmar exclusão
async function confirmarExclusao() {
    if (!usuarioParaExcluir) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${usuarioParaExcluir}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Erro ao excluir usuário');
        }

        mostrarMensagemSucesso('Usuário excluído com sucesso!');
        fecharModal();
        carregarUsuarios();
    } catch (error) {
        mostrarMensagemErro('Erro ao excluir usuário: ' + error.message);
        fecharModal();
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('confirm-modal');
    modal.classList.remove('show');
    usuarioParaExcluir = null;
}

// Mostrar erro de campo
function mostrarErro(field, message) {
    const errorElement = document.getElementById(`${field}-error`);
    if (errorElement) {
        errorElement.textContent = message;
    }
}

// Limpar erros
function limparErros() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
    });
}

// Mostrar mensagem de erro
function mostrarMensagemErro(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.className = 'error-alert';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Mostrar mensagem de sucesso
function mostrarMensagemSucesso(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.className = 'success-message';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 3000);
}

// Formatar data
function formatarData(dataString) {
    if (!dataString) return '-';
    const date = new Date(dataString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Validar email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('confirm-modal');
    if (event.target === modal) {
        fecharModal();
    }
}

