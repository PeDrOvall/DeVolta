const API_URL = 'http://hackathon.tecnologia.ws/api/items';

// Elementos da sidebar
const menuIcon = document.getElementById('menu-icon');
const sidebar = document.getElementById('sidebar');
const overlay = document.querySelector('.overlay');

// Função para abrir/fechar a sidebar
function toggleSidebar() {
    sidebar.classList.toggle('active');
    overlay.classList.toggle('show');
}

// Eventos para abrir e fechar a sidebar
menuIcon.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', toggleSidebar);

// --- Lógica de Upload de Fotos ---
const photoUploadInput = document.getElementById('photo-upload-input');
const addPhotoPlaceholder = document.getElementById('add-photo-placeholder');
const previewContainer = document.getElementById('preview-container');
let uploadedFiles = [];
const MAX_PHOTOS = 6;

addPhotoPlaceholder.addEventListener('click', () => {
    photoUploadInput.click();
});

photoUploadInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
        if (uploadedFiles.length < MAX_PHOTOS) {
            uploadedFiles.push(file);
            renderPhotoPreview(file);
        } else {
            alert(`Máximo de ${MAX_PHOTOS} fotos atingido.`);
            return;
        }
    });

    // Limpar o input para permitir o upload da mesma imagem novamente, se necessário
    photoUploadInput.value = '';
});

function renderPhotoPreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const previewDiv = document.createElement('div');
        previewDiv.className = 'photo-preview';
        previewDiv.innerHTML = `
            <img src="${e.target.result}" alt="Prévia da foto">
            <span class="remove-photo" data-file-name="${file.name}">&times;</span>
        `;
        previewContainer.appendChild(previewDiv);

        previewDiv.querySelector('.remove-photo').addEventListener('click', (event) => {
            const fileNameToRemove = event.target.dataset.fileName;
            uploadedFiles = uploadedFiles.filter(f => f.name !== fileNameToRemove);
            previewDiv.remove();
        });
    };
    reader.readAsDataURL(file);
}

// --- Lógica do Formulário de Cadastro ---
document.getElementById('create-item-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const statusRelato = document.getElementById('status-relato').value;
    const titulo = document.getElementById('titulo').value;
    const descricao = document.getElementById('descricao').value;
    const oferecerGratificacao = document.getElementById('oferecer-gratificacao').checked;
    
    // Campos de localização
    const cep = document.getElementById('cep').value;
    const cidadeEstado = document.getElementById('cidade-estado').value;
    const rua = document.getElementById('rua').value;
    const bairro = document.getElementById('bairro').value;

    // Contatos
    const contatoTelefone = document.getElementById('contato-telefone').checked;
    const contatoWhatsapp = document.getElementById('contato-whatsapp').checked;
    const contatoEmail = document.getElementById('contato-email').checked;

    const instagramPermission = document.getElementById('instagram-permission').checked;

    if (!statusRelato) {
        alert('Por favor, selecione o status do relato.');
        return;
    }
    if (uploadedFiles.length === 0) {
        alert('Por favor, adicione pelo menos uma foto.');
        return;
    }

    const formData = new FormData();
    formData.append('name', titulo);
    formData.append('description', descricao);
    formData.append('status', statusRelato.toUpperCase()); // 'LOST' ou 'FOUND'
    formData.append('reward_offered', oferecerGratificacao);
    
    // Adicionar informações de localização
    formData.append('cep', cep);
    formData.append('city_state', cidadeEstado);
    formData.append('street', rua);
    formData.append('neighborhood', bairro);

    // Adicionar informações de contato
    formData.append('contact_phone', contatoTelefone);
    formData.append('contact_whatsapp', contatoWhatsapp);
    formData.append('contact_email', contatoEmail);

    formData.append('instagram_permission', instagramPermission);


    // Adicionar todas as fotos carregadas
    uploadedFiles.forEach((file, index) => {
        formData.append(`photo_${index}`, file); // Ajuste o nome do campo se a API esperar um array
    });
    
    // **Importante:** A API hackathon.tecnologia.ws/api/items espera apenas UM campo 'photo'.
    // Para funcionar com múltiplas fotos, a API precisaria ser ajustada para aceitar um array de fotos.
    // Para o propósito atual, vamos enviar apenas a primeira foto.
    if (uploadedFiles.length > 0) {
        formData.append('photo', uploadedFiles[0]); // Enviando apenas a primeira foto para a API existente
    }


    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Erro ao criar o item: ${response.status} - ${errorText}`);
        }

        const newItem = await response.json();
        console.log('Item criado com sucesso:', newItem);
        alert('Item cadastrado com sucesso!');
        document.getElementById('create-item-form').reset();
        uploadedFiles = []; // Limpa as fotos
        previewContainer.innerHTML = ''; // Limpa a prévia
        
    } catch (error) {
        console.error('Erro ao criar o item:', error);
        alert('Ocorreu um erro ao cadastrar o item: ' + error.message);
    }
});