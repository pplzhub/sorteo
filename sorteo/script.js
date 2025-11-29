// --- VARIABLES GLOBALES ---
const ADMIN_PASSWORD = "admin";
let participants = []; // Almacena objetos: { name: 'Pedro', wishes: 'ropa deportiva' }
let secretSantaDraw = {}; // Almacena el resultado del sorteo: { 'Tu_Nombre': 'Amigo_Secreto' }

// --- ELEMENTOS DEL DOM ---
const registrationForm = document.getElementById('registration-form');
const participantNameInput = document.getElementById('participant-name');
const wishListInput = document.getElementById('wish-list');
const registrationMessage = document.getElementById('registration-message');
const participantList = document.getElementById('participant-list');
const participantCountSpan = document.getElementById('participant-count');
const adminPasswordInput = document.getElementById('admin-password');
const drawButton = document.getElementById('draw-button');
const resultArea = document.getElementById('result-area');

// Nuevos elementos para la revelación individual
const participantSelector = document.getElementById('participant-selector');
const lookupButton = document.getElementById('lookup-button');
const lookupResultDiv = document.getElementById('lookup-result');
const lookupParticipantNameSpan = document.getElementById('lookup-participant-name');
const drawnNameDisplay = document.getElementById('drawn-name');
const revealButton = document.getElementById('reveal-button');
const wishDetailsDiv = document.getElementById('wish-details');
const drawnWishesDisplay = document.getElementById('drawn-wishes');


// --- FUNCIONES DE UTILIDAD ---

/**
 * Actualiza la "pizarra" con la lista de participantes.
 */
function updateParticipantBoard() {
    participantList.innerHTML = ''; // Limpiar la lista actual
    participants.forEach(p => {
        const listItem = document.createElement('li');
        listItem.textContent = p.name;
        participantList.appendChild(listItem);
    });
    participantCountSpan.textContent = participants.length;
    
    // Habilitar el botón de sorteo si hay al menos 4 participantes
    drawButton.disabled = participants.length < 4 || !isPasswordCorrect();
}

/**
 * Muestra un mensaje de éxito o error en el formulario de registro.
 */
function showRegistrationMessage(msg, isSuccess) {
    registrationMessage.textContent = msg;
    registrationMessage.className = `message ${isSuccess ? 'success' : 'error'}`;
    setTimeout(() => {
        registrationMessage.textContent = '';
        registrationMessage.className = 'message';
    }, 3000);
}

/**
 * Verifica si la contraseña de administrador es correcta.
 */
function isPasswordCorrect() {
    return adminPasswordInput.value === ADMIN_PASSWORD;
}


// --- LÓGICA DEL SORTEO (ALGORITMO) ---

/**
 * Realiza el sorteo de Amigo Secreto asegurando que nadie se regale a sí mismo.
 */
function runSecretSantaDraw(names) {
    const givers = [...names];
    let receivers = [...names];
    let assignment = {};
    let attempts = 0;
    const MAX_ATTEMPTS = 100;

    // Bucle para reintentar el sorteo si falla la condición final (ej: el último se da a sí mismo)
    while (givers.length > 0 && attempts < MAX_ATTEMPTS) {
        attempts++;
        assignment = {};
        receivers = [...names];
        let successfulAssignment = true;
        
        // Iterar sobre una copia de los dadores para no modificar el bucle
        for (const giver of [...givers]) { 
            
            const eligibleReceivers = receivers.filter(receiver => receiver !== giver);
            
            if (eligibleReceivers.length === 0) {
                // Fallo: el único receptor disponible es el dador (necesita reintentar el sorteo)
                successfulAssignment = false;
                break;
            }

            // Seleccionar un receptor al azar
            const randomIndex = Math.floor(Math.random() * eligibleReceivers.length);
            const receiver = eligibleReceivers[randomIndex];

            // Asignar y remover de la lista de receptores
            assignment[giver] = receiver;
            const receiverIndex = receivers.indexOf(receiver);
            receivers.splice(receiverIndex, 1);
        }

        if (successfulAssignment && receivers.length === 0) {
            // Sorteo exitoso
            return assignment;
        }
    }
    
    // Si se agotan los intentos
    alert('Error crítico al realizar el sorteo. Inténtalo de nuevo.');
    return {};
}


// --- MANEJADORES DE EVENTOS ---

/**
 * Maneja el envío del formulario de registro.
 */
registrationForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = participantNameInput.value.trim();
    const wishes = wishListInput.value.trim();

    if (name === "" || wishes === "") {
        showRegistrationMessage('Ambos campos son obligatorios.', false);
        return;
    }

    if (participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        showRegistrationMessage(`El nombre "${name}" ya está registrado.`, false);
        return;
    }

    participants.push({ name: name, wishes: wishes });

    participantNameInput.value = '';
    wishListInput.value = '';
    showRegistrationMessage(`¡${name} registrado con éxito!`, true);
    updateParticipantBoard();
});

/**
 * Habilita/Deshabilita el botón de sorteo basado en la contraseña.
 */
adminPasswordInput.addEventListener('input', function() {
    drawButton.disabled = participants.length < 4 || !isPasswordCorrect();
});

/**
 * Maneja el clic en el botón de Sorteo (Admin).
 */
drawButton.addEventListener('click', function() {
    if (!isPasswordCorrect()) {
        alert('Contraseña de administrador incorrecta.');
        return;
    }
    if (participants.length < 4) {
        alert('Se necesitan al menos 4 participantes para el sorteo.');
        return;
    }

    // 1. Realizar el sorteo
    secretSantaDraw = runSecretSantaDraw(participants.map(p => p.name));
    
    if (Object.keys(secretSantaDraw).length === 0) {
        return; // El sorteo falló
    }

    // 2. Mostrar la sección de revelación individual para el admin
    resultArea.classList.remove('hidden');
    
    // 3. Llenar el selector de participantes
    participantSelector.innerHTML = '<option value="" disabled selected>--- Elegir Participante ---</option>';
    participants.forEach(p => {
        const option = document.createElement('option');
        option.value = p.name;
        option.textContent = p.name;
        participantSelector.appendChild(option);
    });
    
    // Ocultar resultados de un sorteo previo
    lookupResultDiv.classList.add('hidden');
    revealButton.classList.add('hidden');
    wishDetailsDiv.classList.add('hidden');
    
    alert('Sorteo realizado. Administrador: Por favor, seleccione un participante para revelarle su amigo secreto.');
});

/**
 * Nuevo manejador para buscar el resultado de un participante (Admin).
 */
lookupButton.addEventListener('click', function() {
    const selectedParticipant = participantSelector.value;
    
    if (!selectedParticipant) {
        alert('Por favor, selecciona un participante de la lista.');
        return;
    }
    
    const secretFriendName = secretSantaDraw[selectedParticipant];
    
    if (secretFriendName) {
        // 1. Mostrar quién está mirando el resultado
        lookupParticipantNameSpan.textContent = selectedParticipant;
        
        // 2. Mostrar el nombre del amigo secreto
        drawnNameDisplay.textContent = secretFriendName;
        
        // 3. Mostrar el área de resultado y el botón de "Revelar Deseos"
        lookupResultDiv.classList.remove('hidden');
        revealButton.classList.remove('hidden');
        wishDetailsDiv.classList.add('hidden'); // Asegurarse de que los deseos estén ocultos al inicio

        // 4. Configurar el botón para revelar los deseos de ese amigo secreto
        revealButton.onclick = function() {
            const secretFriend = participants.find(p => p.name === secretFriendName);
            if (secretFriend) {
                drawnWishesDisplay.textContent = secretFriend.wishes;
                wishDetailsDiv.classList.remove('hidden');
                revealButton.classList.add('hidden');
            }
        };
        
        // Mensaje de guía para el administrador
        // El administrador debe comunicar el nombre del amigo secreto al participante
        // y luego el participante puede hacer clic en "Ver Deseos de Regalo".
        alert(`¡Administrador, el amigo secreto de ${selectedParticipant} es ${secretFriendName}! Ahora el participante debe ver la pantalla.`);

    } else {
        alert(`Error: No se encontró un amigo secreto para ${selectedParticipant}.`);
    }
});


// Inicializar la pizarra al cargar la página
updateParticipantBoard();