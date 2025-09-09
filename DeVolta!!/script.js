const API_URL = 'http://hackathon.tecnologia.ws/api/items';

let allItems = [];
let currentFilter = 'all';

// Elementos da sidebar e busca
const menuIcon = document.getElementById('menu-icon');
const sidebar = document.getElementById('sidebar');
const overlay = document.querySelector('.overlay');
const searchInput = document.getElementById('search-input');
const filterIcon = document.getElementById('filter-icon');
const filterMenu = document.getElementById('filter-menu');

// Função para abrir/fechar a sidebar
function toggleSidebar() {
    sidebar.classList.toggle('active');
    overlay.classList.toggle('show');
}

// Eventos para abrir e fechar a sidebar
menuIcon.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', toggleSidebar);

// --- Lógica da Barra de Pesquisa ---
searchInput.addEventListener('input', () => {
    applyFilterAndSearch();
});

// --- Lógica do Filtro ---
filterIcon.addEventListener('click', () => {
    filterMenu.classList.toggle('active');
});

filterMenu.addEventListener('click', (event) => {
    const selectedOption = event.target.closest('.filter-option');
    if (selectedOption) {
        currentFilter = selectedOption.dataset.filter;
        filterMenu.classList.remove('active');
        
        // Remove a classe "selected" de todas as opções
        document.querySelectorAll('.filter-option').forEach(option => {
            option.classList.remove('selected');
        });
        // Adiciona a classe "selected" na opção clicada
        selectedOption.classList.add('selected');
        
        applyFilterAndSearch();
    }
});

function applyFilterAndSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    
    // Filtra primeiro pela pesquisa
    let filteredItems = allItems.filter(item => {
        const name = item.name.toLowerCase();
        const description = (item.description || '').toLowerCase();
        return name.includes(searchTerm) || description.includes(searchTerm);
    });

    // Depois, filtra pelo status, se um filtro estiver ativo
    if (currentFilter !== 'all') {
        filteredItems = filteredItems.filter(item => item.status.toLowerCase() === currentFilter);
    }

    displayItems(filteredItems);
}

// --- Funções helper ---
function getRandomAvatar() {
    const avatarIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const randomId = avatarIds[Math.floor(Math.random() * avatarIds.length)];
    return `https://i.pravatar.cc/150?img=${randomId}`;
}

function getRandomUserName() {
    const names = ["Ana Silva", "João Pedro", "Ricardo G.", "Maria F.", "Carlos A.", "Patrícia S."];
    return names[Math.floor(Math.random() * names.length)];
}

function getRandomDate() {
    const now = new Date();
    const randomDaysAgo = Math.floor(Math.random() * 30);
    const randomHoursAgo = Math.floor(Math.random() * 24);
    
    now.setDate(now.getDate() - randomDaysAgo);
    now.setHours(now.getHours() - randomHoursAgo);

    const optionsDate = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const optionsTime = { hour: '2-digit', minute: '2-digit' };

    return `${now.toLocaleDateString('pt-BR', optionsDate)}, às ${now.toLocaleTimeString('pt-BR', optionsTime)}`;
}

// --- Funções da API e Renderização ---
async function fetchAndDisplayItems() {
    try {
        const response = await fetch(API_URL);
        const items = await response.json();
        
        allItems = items;
        
        applyFilterAndSearch();
        
    } catch (error) {
        console.error('Erro ao buscar os itens:', error);
    }
}

function displayItems(itemsToDisplay) {
    const listContainer = document.getElementById('item-list');
    listContainer.innerHTML = '';
    
    if (itemsToDisplay.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: #777;">Nenhum item encontrado com esse filtro.</p>';
        return;
    }

    itemsToDisplay.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';

        const imgSrc = `data:${item.mime_type};base64,${item.photo}`;
        
        const statusClass = item.status === 'LOST' ? 'status-lost' : 'status-found';
        const statusText = item.status === 'LOST' ? 'Perdido' : 'Encontrado';
        const buttonText = item.status === 'LOST' ? 'Marcar como Achado' : 'Status: Achado';
        const buttonDisabled = item.status === 'FOUND';

        const avatarUrl = getRandomAvatar();
        const userName = getRandomUserName();
        const postDate = getRandomDate();

        card.innerHTML = `
            <div class="user-info">
                <img src="${avatarUrl}" alt="Avatar do usuário">
                <div class="user-details">
                    <div class="user-name">${userName}</div>
                    <div class="post-date">${postDate}</div>
                </div>
                <div class="card-actions">
                    <i class="fas fa-upload icon"></i>
                    <i class="fas fa-ellipsis-v icon"></i>
                </div>
            </div>
            <div class="item-content">
                <p class="item-status ${statusClass}">${statusText}</p>
                <h3 class="item-name">${item.name}</h3>
                <p class="item-description">${item.description || 'Sem descrição detalhada.'}</p>
                ${item.photo ? `<img src="${imgSrc}" alt="${item.name}" class="item-photo">` : ''}
                <p class="item-location">Localização: ${item.description ? item.description.substring(0, 50) + '...' : 'Não especificada'}</p>
                <button class="found-btn" data-item-id="${item.id}" ${buttonDisabled ? 'disabled' : ''}>
                    ${buttonText}
                </button>
            </div>
        `;
        listContainer.appendChild(card);
    });
    addEventListenersToButtons();
}

async function updateItemStatus(itemId) {
    const url = `${API_URL}/${itemId}`;
    const dadosParaAtualizar = { status: 'FOUND' };

    try {
        const response = await fetch(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosParaAtualizar),
        });

        if (!response.ok) {
            throw new Error(`Erro ao atualizar o item: ${response.status}`);
        }

        const updatedItem = await response.json();
        console.log('Item atualizado com sucesso:', updatedItem);
        alert('Status do item atualizado para "FOUND"!');
        fetchAndDisplayItems();
        
    } catch (error) {
        console.error('Erro ao atualizar o item:', error);
        alert('Ocorreu um erro ao atualizar o status do item.');
    }
}

function addEventListenersToButtons() {
    document.querySelectorAll('.found-btn').forEach(button => {
        button.addEventListener('click', () => {
            const itemId = button.getAttribute('data-item-id');
            updateItemStatus(itemId);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchAndDisplayItems();
    document.querySelector('.filter-option[data-filter="all"]').classList.add('selected');
});