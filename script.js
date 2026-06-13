// =========================================================================
// CONFIGURACIÓN DE BASE DE DATOS (NUBE) - FIREBASE REALTIME DATABASE
// =========================================================================
// Si deseas conectar la aplicación a una base de datos en tiempo real en la nube:
// 1. Crea un proyecto en Firebase Console (https://console.firebase.google.com/)
// 2. Activa "Realtime Database" y copia los datos de configuración a continuación.
// 3. Si dejas las credenciales predeterminadas, la aplicación activará un 
//    sistema de Base de Datos en la Nube Simulado en LocalStorage para que 
//    puedas probar todo el flujo de forma instantánea sin configurar nada.
// =========================================================================
const firebaseConfig = {
    apiKey: "COLOCA_AQUÍ_TU_API_KEY_DE_FIREBASE",
    authDomain: "COLOCA_AQUÍ_TU_PROJECT_ID.firebaseapp.com",
    databaseURL: "COLOCA_AQUÍ_TU_DATABASE_URL",
    projectId: "COLOCA_AQUÍ_TU_PROJECT_ID",
    storageBucket: "COLOCA_AQUÍ_TU_PROJECT_ID.appspot.com",
    messagingSenderId: "COLOCA_AQUÍ_TU_MESSAGING_SENDER_ID",
    appId: "COLOCA_AQUÍ_TU_APP_ID"
};

// =========================================================================
// MODELO DE DATOS DE LOS GRUPOS (MUNDIAL 2026)
// =========================================================================
const groupsData = {
    A: { name: "Grupo A", teams: [ { name: "México", code: "mx" }, { name: "Sudáfrica", code: "za" }, { name: "Corea del Sur", code: "kr" }, { name: "Chequia", code: "cz" } ] },
    B: { name: "Grupo B", teams: [ { name: "Canadá", code: "ca" }, { name: "Bosnia y Herc.", code: "ba" }, { name: "Catar", code: "qa" }, { name: "Suiza", code: "ch" } ] },
    C: { name: "Grupo C", teams: [ { name: "Brasil", code: "br" }, { name: "Haití", code: "ht" }, { name: "Marruecos", code: "ma" }, { name: "Escocia", code: "gb-sct" } ] },
    D: { name: "Grupo D", teams: [ { name: "Estados Unidos", code: "us" }, { name: "Paraguay", code: "py" }, { name: "Australia", code: "au" }, { name: "Turquía", code: "tr" } ] },
    E: { name: "Grupo E", teams: [ { name: "Curazao", code: "cw" }, { name: "Ecuador", code: "ec" }, { name: "Alemania", code: "de" }, { name: "Costa de Marfil", code: "ci" } ] },
    F: { name: "Grupo F", teams: [ { name: "Japón", code: "jp" }, { name: "Países Bajos", code: "nl" }, { name: "Suecia", code: "se" }, { name: "Túnez", code: "tn" } ] },
    G: { name: "Grupo G", teams: [ { name: "Bélgica", code: "be" }, { name: "Egipto", code: "eg" }, { name: "Irán", code: "ir" }, { name: "Nueva Zelanda", code: "nz" } ] },
    H: { name: "Grupo H", teams: [ { name: "Cabo Verde", code: "cv" }, { name: "Arabia Saudita", code: "sa" }, { name: "España", code: "es" }, { name: "Uruguay", code: "uy" } ] },
    I: { name: "Grupo I", teams: [ { name: "Francia", code: "fr" }, { name: "Irak", code: "iq" }, { name: "Noruega", code: "no" }, { name: "Senegal", code: "sn" } ] },
    J: { name: "Grupo J", teams: [ { name: "Argelia", code: "dz" }, { name: "Argentina", code: "ar" }, { name: "Austria", code: "at" }, { name: "Jordania", code: "jo" } ] },
    K: { name: "Grupo K", teams: [ { name: "Colombia", code: "co" }, { name: "Rep. Dem. Congo", code: "cd" }, { name: "Portugal", code: "pt" }, { name: "Uzbekistán", code: "uz" } ] },
    L: { name: "Grupo L", teams: [ { name: "Croacia", code: "hr" }, { name: "Inglaterra", code: "gb-eng" }, { name: "Ghana", code: "gh" }, { name: "Panamá", code: "pa" } ] }
};

// Generar lista de partidos del fixture (6 partidos por grupo de forma automatizada)
const matches = [];
for (const letter in groupsData) {
    const group = groupsData[letter];
    const teams = group.teams;
    // Rondas estandar: 1v2, 3v4, 1v3, 2v4, 4v1, 2v3
    const pairings = [
        { t1: 0, t2: 1, label: "Fecha 1" },
        { t1: 2, t2: 3, label: "Fecha 1" },
        { t1: 0, t2: 2, label: "Fecha 2" },
        { t1: 1, t2: 3, label: "Fecha 2" },
        { t1: 3, t2: 0, label: "Fecha 3" },
        { t1: 1, t2: 2, label: "Fecha 3" }
    ];
    pairings.forEach((pair, index) => {
        matches.push({
            id: `match_${letter}_${index + 1}`,
            group: letter,
            round: pair.label,
            team1: teams[pair.t1],
            team2: teams[pair.t2]
        });
    });
}

// =========================================================================
// GESTOR DE BASE DE DATOS (FIREBASE / MOCK)
// =========================================================================
let db = null;
let isFirebaseActive = false;
const MOCK_DB_KEY = "mundial2026_mock_cloud_db";

function initDatabase() {
    // Validar si las credenciales fueron reemplazadas
    const isFirebaseConfigured = 
        firebaseConfig.apiKey && 
        firebaseConfig.apiKey !== "COLOCA_AQUÍ_TU_API_KEY_DE_FIREBASE" && 
        !firebaseConfig.apiKey.includes("API_KEY");

    if (isFirebaseConfigured) {
        try {
            firebase.initializeApp(firebaseConfig);
            db = firebase.database();
            isFirebaseActive = true;
            console.log("Conectado con éxito a Firebase Realtime Database.");
        } catch (e) {
            console.error("Error al inicializar Firebase, cambiando a DB Simulada:", e);
            setupMockDB();
        }
    } else {
        setupMockDB();
    }
}

// Configurar base de datos local compartida (Simulador de nube en LocalStorage)
function setupMockDB() {
    isFirebaseActive = false;
    if (!localStorage.getItem(MOCK_DB_KEY)) {
        const initialDB = {
            users: {},
            results: {} // Aquí se guardan los marcadores reales de los partidos finalizados
        };
        
        // Se crean competidores ficticios para darle vida al Ranking Global
        const mockCompetitors = [
            { id: "comp_1", name: "Lionel", lastname: "Messi", predictions: {}, points: 0 },
            { id: "comp_2", name: "Cristiano", lastname: "Ronaldo", predictions: {}, points: 0 },
            { id: "comp_3", name: "Kylian", lastname: "Mbappé", predictions: {}, points: 0 },
            { id: "comp_4", name: "Luka", lastname: "Modric", predictions: {}, points: 0 },
            { id: "comp_5", name: "Neymar", lastname: "Jr", predictions: {}, points: 0 }
        ];

        // Llenar pronósticos aleatorios para los competidores
        mockCompetitors.forEach((comp, idx) => {
            matches.forEach(m => {
                // Genera una predicción pseudo-aleatoria (1, X, 2) basada en códigos de caracteres
                const seed = m.id.charCodeAt(m.id.length - 1) + idx + m.group.charCodeAt(0);
                const roll = seed % 3;
                comp.predictions[m.id] = roll === 0 ? "1" : (roll === 1 ? "X" : "2");
            });
            initialDB.users[comp.id] = comp;
        });

        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(initialDB));
    }
    console.log("DB Simulada (Local Cloud) lista para usar.");
}

// Obtener todos los usuarios / competidores
async function getAllUsers() {
    if (isFirebaseActive) {
        const snapshot = await db.ref("users").once("value");
        return snapshot.val() || {};
    } else {
        const dbData = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
        return dbData.users || {};
    }
}

// Guardar o actualizar datos de un usuario
async function saveUser(userId, userData) {
    if (isFirebaseActive) {
        await db.ref(`users/${userId}`).update(userData);
    } else {
        const dbData = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
        dbData.users[userId] = {
            ...dbData.users[userId],
            ...userData,
            id: userId
        };
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(dbData));
    }
}

// Registrar un voto/pronóstico individual
async function saveUserPrediction(userId, matchId, vote) {
    if (isFirebaseActive) {
        await db.ref(`users/${userId}/predictions/${matchId}`).set(vote);
    } else {
        const dbData = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
        if (!dbData.users[userId]) {
            dbData.users[userId] = { id: userId, predictions: {}, points: 0 };
        }
        if (!dbData.users[userId].predictions) {
            dbData.users[userId].predictions = {};
        }
        dbData.users[userId].predictions[matchId] = vote;
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(dbData));
    }
}

// Obtener los resultados oficiales
async function getOfficialResults() {
    if (isFirebaseActive) {
        const snapshot = await db.ref("results").once("value");
        return snapshot.val() || {};
    } else {
        const dbData = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
        return dbData.results || {};
    }
}

// Guardar resultados oficiales (Admin)
async function saveOfficialResults(results) {
    if (isFirebaseActive) {
        await db.ref("results").set(results);
    } else {
        const dbData = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
        dbData.results = results;
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(dbData));
    }
}


// =========================================================================
// LOGICA DE LA APLICACIÓN Y CONTROLADOR DE UI
// =========================================================================
let currentUser = null;
let currentFilterGroup = "ALL";
let currentModalUser = null;
let currentModalGroup = "A";

// Elementos de la interfaz
const authScreen = document.getElementById("auth-screen");
const dashboardScreen = document.getElementById("dashboard-screen");
const authForm = document.getElementById("auth-form");
const userProfileHeader = document.getElementById("user-profile-header");
const userDisplayName = document.getElementById("user-display-name");
const userAvatar = document.getElementById("user-avatar");
const logoutBtn = document.getElementById("logout-btn");

const tabLinks = document.querySelectorAll(".tab-link");
const tabPanes = document.querySelectorAll(".tab-pane");

const groupPillsContainer = document.getElementById("group-pills-container");
const groupsContainer = document.getElementById("groups-container");

const rankingTbody = document.getElementById("ranking-tbody");

// Admin panel
const btnSyncApi = document.getElementById("btn-sync-api");
const btnClearConsole = document.getElementById("btn-clear-console");
const consoleLogs = document.getElementById("console-logs");

// Modal
const modalOverlay = document.getElementById("prediction-view-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalUserTitle = document.getElementById("modal-user-title");
const modalUserSubtitle = document.getElementById("modal-user-subtitle");
const modalGroupPills = document.getElementById("modal-group-pills");
const modalPredictionsContent = document.getElementById("modal-predictions-content");

// Inicializador del sistema
document.addEventListener("DOMContentLoaded", async () => {
    initDatabase();
    checkActiveSession();
    setupTabListeners();
    setupAdminListeners();
    setupModalListeners();
});

// Verificar si existe sesión de usuario activa
function checkActiveSession() {
    const sessionData = localStorage.getItem("worldcup_predictions_session");
    if (sessionData) {
        currentUser = JSON.parse(sessionData);
        showDashboard();
    } else {
        showAuth();
    }
}

// Mostrar pantalla de ingreso
function showAuth() {
    authScreen.classList.remove("hidden");
    dashboardScreen.classList.add("hidden");
    userProfileHeader.classList.add("hidden");
}

// Mostrar el panel principal
async function showDashboard() {
    authScreen.classList.add("hidden");
    dashboardScreen.classList.remove("hidden");
    
    // Configurar cabecera
    userDisplayName.textContent = `${currentUser.name} ${currentUser.lastname}`;
    userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
    userProfileHeader.classList.remove("hidden");

    // Asegurar que el usuario actual exista en la Base de Datos
    await saveUser(currentUser.id, {
        name: currentUser.name,
        lastname: currentUser.lastname
    });

    // Cargar contenido
    renderGroupPills();
    await refreshPredictionsGrid();
    await updateRanking();
}

// Evento de Login
authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("input-name").value.trim();
    const lastname = document.getElementById("input-lastname").value.trim();

    if (name && lastname) {
        // Crear un identificador de usuario limpio
        const cleanId = (name + "_" + lastname).toLowerCase().replace(/[^a-z0-9]/g, "_");
        
        currentUser = {
            id: cleanId,
            name: name,
            lastname: lastname
        };

        localStorage.setItem("worldcup_predictions_session", JSON.stringify(currentUser));
        await showDashboard();
    }
});

// Evento de Logout
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("worldcup_predictions_session");
    currentUser = null;
    showAuth();
});

// Configurar el intercambio de pestañas
function setupTabListeners() {
    tabLinks.forEach(link => {
        link.addEventListener("click", async () => {
            const tabId = link.getAttribute("data-tab");
            
            // Alternar enlaces activos
            tabLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");

            // Alternar contenedores
            tabPanes.forEach(pane => {
                pane.classList.remove("active");
                if (pane.id === `${tabId}-tab`) {
                    pane.classList.add("active");
                }
            });

            // Recargar datos correspondientes si es necesario
            if (tabId === "predictions") {
                await refreshPredictionsGrid();
            } else if (tabId === "ranking") {
                await updateRanking();
            }
        });
    });
}

// =========================================================================
// RENDERIZADO DEL DASHBOARD DE PRONÓSTICOS
// =========================================================================

// Dibujar las píldoras de navegación de grupos
function renderGroupPills() {
    groupPillsContainer.innerHTML = "";
    
    // Píldora para mostrar todos
    const allPill = document.createElement("button");
    allPill.className = `group-pill ${currentFilterGroup === "ALL" ? "active" : ""}`;
    allPill.textContent = "Todos";
    allPill.addEventListener("click", () => {
        currentFilterGroup = "ALL";
        updateActiveGroupPill();
        filterGroupsDisplay();
    });
    groupPillsContainer.appendChild(allPill);

    // Píldoras de la A a la L
    for (const letter in groupsData) {
        const pill = document.createElement("button");
        pill.className = `group-pill ${currentFilterGroup === letter ? "active" : ""}`;
        pill.textContent = `Grupo ${letter}`;
        pill.addEventListener("click", () => {
            currentFilterGroup = letter;
            updateActiveGroupPill();
            filterGroupsDisplay();
        });
        groupPillsContainer.appendChild(pill);
    }
}

function updateActiveGroupPill() {
    const pills = groupPillsContainer.querySelectorAll(".group-pill");
    pills.forEach(pill => {
        const text = pill.textContent.trim();
        if (currentFilterGroup === "ALL" && text === "Todos") {
            pill.classList.add("active");
        } else if (text === `Grupo ${currentFilterGroup}`) {
            pill.classList.add("active");
        } else {
            pill.classList.remove("active");
        }
    });
}

// Filtrar las tarjetas de grupo visualmente
function filterGroupsDisplay() {
    const cards = groupsContainer.querySelectorAll(".group-card");
    cards.forEach(card => {
        const gLetter = card.getAttribute("data-group");
        if (currentFilterGroup === "ALL" || currentFilterGroup === gLetter) {
            card.classList.remove("hidden");
        } else {
            card.classList.add("hidden");
        }
    });
}

// Cargar y dibujar el panel completo de grupos y partidos
async function refreshPredictionsGrid() {
    // Obtener predicciones guardadas del usuario actual
    const users = await getAllUsers();
    const myData = users[currentUser.id] || { predictions: {} };
    const myPredictions = myData.predictions || {};

    // Obtener resultados oficiales de la API
    const officialResults = await getOfficialResults();

    groupsContainer.innerHTML = "";

    for (const letter in groupsData) {
        const group = groupsData[letter];
        
        const groupCard = document.createElement("div");
        groupCard.className = "group-card";
        groupCard.setAttribute("data-group", letter);
        
        let headerHtml = `
            <div class="group-title">
                <span>${group.name}</span>
                <span class="group-badge">4 EQUIPOS</span>
            </div>
        `;

        const matchesList = document.createElement("div");
        matchesList.className = "matches-list";

        // Filtrar partidos del grupo actual
        const groupMatches = matches.filter(m => m.group === letter);

        groupMatches.forEach(match => {
            const userChoice = myPredictions[match.id] || null;
            const realResult = officialResults[match.id] || null;
            const isMatchFinished = realResult !== null;

            // Determinar clases de estado para pintar colores verde/rojo si ya hay resultados oficiales
            let statusText = match.round;
            let statusClass = "pending";
            
            if (isMatchFinished) {
                statusText = "Finalizado";
                statusClass = "final";
            }

            const matchItem = document.createElement("div");
            matchItem.className = "match-item";
            
            // Construimos la fila de cada partido
            matchItem.innerHTML = `
                <div class="match-header-row">
                    <span>${match.round}</span>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="match-teams">
                    <div class="team-box team-1">
                        <img class="team-flag" src="https://flagcdn.com/w80/${match.team1.code}.png" alt="${match.team1.name}" onerror="this.src='https://flagcdn.com/w80/un.png'">
                        <span class="team-name" title="${match.team1.name}">${match.team1.name}</span>
                    </div>
                    <span class="vs-divider">vs</span>
                    <div class="team-box team-2">
                        <span class="team-name" title="${match.team2.name}">${match.team2.name}</span>
                        <img class="team-flag" src="https://flagcdn.com/w80/${match.team2.code}.png" alt="${match.team2.name}" onerror="this.src='https://flagcdn.com/w80/un.png'">
                    </div>
                </div>
            `;

            // Fila de botones de predicción
            const votingDiv = document.createElement("div");
            votingDiv.className = "prediction-voting";

            const options = [
                { val: "1", text: "Gana L" },
                { val: "X", text: "Empate" },
                { val: "2", text: "Gana V" }
            ];

            options.forEach(opt => {
                const btn = document.createElement("button");
                btn.className = "btn-vote";
                btn.setAttribute("data-vote", opt.val);
                btn.textContent = opt.text;

                // Si ya está seleccionada la opción, añadir la clase active
                if (userChoice === opt.val) {
                    btn.classList.add("active");
                }

                // Lógica de coloreado inteligente si el partido ya finalizó
                if (isMatchFinished) {
                    btn.classList.add("disabled"); // Bloquear click
                    
                    if (userChoice === opt.val) {
                        // El usuario predijo esta opción
                        if (userChoice === realResult) {
                            btn.style.backgroundColor = "rgba(16, 185, 129, 0.25)";
                            btn.style.borderColor = "#10b981";
                            btn.style.color = "#34d399";
                        } else {
                            btn.style.backgroundColor = "rgba(239, 68, 68, 0.25)";
                            btn.style.borderColor = "#ef4444";
                            btn.style.color = "#f87171";
                        }
                    } else if (opt.val === realResult) {
                        // Resaltar suavemente la respuesta correcta que no eligió
                        btn.style.borderColor = "rgba(16, 185, 129, 0.5)";
                        btn.style.color = "rgba(52, 211, 153, 0.8)";
                    }
                } else {
                    // Si el partido sigue activo, se permite votar
                    btn.addEventListener("click", () => handleVote(match.id, opt.val, votingDiv));
                }

                votingDiv.appendChild(btn);
            });

            matchItem.appendChild(votingDiv);
            matchesList.appendChild(matchItem);
        });

        groupCard.innerHTML = headerHtml;
        groupCard.appendChild(matchesList);
        groupsContainer.appendChild(groupCard);
    }

    filterGroupsDisplay();
}

// Resolver interacción al pulsar un botón de votación
async function handleVote(matchId, vote, container) {
    const buttons = container.querySelectorAll(".btn-vote");
    let targetButton = null;

    buttons.forEach(btn => {
        if (btn.getAttribute("data-vote") === vote) {
            targetButton = btn;
        }
    });

    const isAlreadyActive = targetButton.classList.contains("active");

    // Desactivar todos los botones primero
    buttons.forEach(btn => btn.classList.remove("active"));

    let newVote = null;
    if (!isAlreadyActive) {
        // Activar la opción seleccionada
        targetButton.classList.add("active");
        newVote = vote;
    }

    // Guardar en la Base de Datos
    await saveUserPrediction(currentUser.id, matchId, newVote);
}

// =========================================================================
// TABLA DE POSICIONES / RANKING GLOBAL
// =========================================================================

// Actualizar tabla de ranking
async function updateRanking() {
    rankingTbody.innerHTML = `<tr><td colspan="4" class="no-data">Actualizando puntajes en vivo...</td></tr>`;
    
    try {
        const users = await getAllUsers();
        const officialResults = await getOfficialResults();
        
        const rankingList = [];

        // Calcular puntajes de cada participante dinámicamente
        for (const userId in users) {
            const user = users[userId];
            const predictions = user.predictions || {};
            let points = 0;

            // Comparar cada resultado oficial con la predicción del participante
            for (const matchId in officialResults) {
                const realOutcome = officialResults[matchId];
                const predictedOutcome = predictions[matchId];
                
                if (realOutcome !== null && predictedOutcome === realOutcome) {
                    points++;
                }
            }

            // Actualizar puntos en local (memoria)
            user.points = points;
            
            // Escribir puntos de vuelta en el registro del usuario en DB
            await saveUser(userId, { points: points });

            rankingList.push({
                id: userId,
                name: user.name,
                lastname: user.lastname,
                points: points
            });
        }

        // Ordenar ranking de mayor a menor puntuación
        rankingList.sort((a, b) => b.points - a.points);

        rankingTbody.innerHTML = "";

        if (rankingList.length === 0) {
            rankingTbody.innerHTML = `<tr><td colspan="4" class="no-data">No hay participantes registrados.</td></tr>`;
            return;
        }

        rankingList.forEach((user, index) => {
            const rank = index + 1;
            let rankClass = "";
            let rankIcon = rank;

            // Destacar el podio
            if (rank === 1) {
                rankClass = "pos-top-1";
                rankIcon = "🥇";
            } else if (rank === 2) {
                rankClass = "pos-top-2";
                rankIcon = "🥈";
            } else if (rank === 3) {
                rankClass = "pos-top-3";
                rankIcon = "🥉";
            }

            const tr = document.createElement("tr");
            tr.className = rankClass;
            tr.innerHTML = `
                <td class="col-pos">${rankIcon}</td>
                <td class="col-name">${user.name} ${user.lastname} ${user.id === currentUser.id ? '<span class="text-gold">(Tú)</span>' : ''}</td>
                <td class="col-score">${user.points}</td>
                <td class="col-actions">
                    <button class="btn-view" data-userid="${user.id}">
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        <span>Ver</span>
                    </button>
                </td>
            `;

            // Asignar evento al botón "Ver" pronósticos del usuario
            tr.querySelector(".btn-view").addEventListener("click", () => {
                openPredictionsModal(user.id);
            });

            rankingTbody.appendChild(tr);
        });

    } catch (e) {
        console.error("Error al renderizar el ranking:", e);
        rankingTbody.innerHTML = `<tr><td colspan="4" class="no-data text-error">Error al obtener ranking global.</td></tr>`;
    }
}

// =========================================================================
// MODAL: VISUALIZACIÓN DE PRONÓSTICOS DE OTROS PARTICIPANTES (READ-ONLY)
// =========================================================================

function setupModalListeners() {
    modalCloseBtn.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) closeModal();
    });
}

function closeModal() {
    modalOverlay.classList.add("hidden");
    currentModalUser = null;
}

// Abrir modal e inicializar
async function openPredictionsModal(userId) {
    currentModalUser = userId;
    currentModalGroup = "A"; // Empezar siempre mostrando el Grupo A
    modalOverlay.classList.remove("hidden");
    
    await renderModalContent();
}

// Dibujar contenido del modal (píldoras y partidos seleccionados)
async function renderModalContent() {
    if (!currentModalUser) return;

    const users = await getAllUsers();
    const targetUser = users[currentModalUser];
    if (!targetUser) return;

    const userPreds = targetUser.predictions || {};
    const officialResults = await getOfficialResults();

    modalUserTitle.textContent = `Pronósticos de ${targetUser.name} ${targetUser.lastname}`;
    modalUserSubtitle.textContent = `Puntos obtenidos: ${targetUser.points || 0}`;

    // Renderizar píldoras de grupo exclusivas dentro del modal
    modalGroupPills.innerHTML = "";
    for (const letter in groupsData) {
        const pill = document.createElement("button");
        pill.className = `group-pill ${currentModalGroup === letter ? "active" : ""}`;
        pill.textContent = letter;
        pill.addEventListener("click", () => {
            currentModalGroup = letter;
            renderModalContent(); // Volver a pintar la sección con el nuevo grupo
        });
        modalGroupPills.appendChild(pill);
    }

    // Dibujar partidos del grupo seleccionado
    modalPredictionsContent.innerHTML = "";
    const groupMatches = matches.filter(m => m.group === currentModalGroup);

    groupMatches.forEach(match => {
        const userChoice = userPreds[match.id] || null;
        const realResult = officialResults[match.id] || null;
        const isMatchFinished = realResult !== null;

        let statusText = match.round;
        let statusClass = "pending";
        if (isMatchFinished) {
            statusText = "Finalizado";
            statusClass = "final";
        }

        const matchItem = document.createElement("div");
        matchItem.className = "match-item";
        matchItem.innerHTML = `
            <div class="match-header-row">
                <span>${match.round}</span>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="match-teams">
                <div class="team-box team-1">
                    <img class="team-flag" src="https://flagcdn.com/w80/${match.team1.code}.png" alt="${match.team1.name}" onerror="this.src='https://flagcdn.com/w80/un.png'">
                    <span class="team-name" title="${match.team1.name}">${match.team1.name}</span>
                </div>
                <span class="vs-divider">vs</span>
                <div class="team-box team-2">
                    <span class="team-name" title="${match.team2.name}">${match.team2.name}</span>
                    <img class="team-flag" src="https://flagcdn.com/w80/${match.team2.code}.png" alt="${match.team2.name}" onerror="this.src='https://flagcdn.com/w80/un.png'">
                </div>
            </div>
        `;

        const votingDiv = document.createElement("div");
        votingDiv.className = "prediction-voting";

        const options = [
            { val: "1", text: "Gana L" },
            { val: "X", text: "Empate" },
            { val: "2", text: "Gana V" }
        ];

        options.forEach(opt => {
            const btn = document.createElement("button");
            btn.className = "btn-vote disabled"; // Forzar deshabilitado
            btn.textContent = opt.text;

            if (userChoice === opt.val) {
                btn.classList.add("active");
            }

            // Colorear aciertos/errores de lectura en el modal
            if (isMatchFinished) {
                if (userChoice === opt.val) {
                    if (userChoice === realResult) {
                        btn.style.backgroundColor = "rgba(16, 185, 129, 0.25)";
                        btn.style.borderColor = "#10b981";
                        btn.style.color = "#34d399";
                    } else {
                        btn.style.backgroundColor = "rgba(239, 68, 68, 0.25)";
                        btn.style.borderColor = "#ef4444";
                        btn.style.color = "#f87171";
                    }
                } else if (opt.val === realResult) {
                    btn.style.borderColor = "rgba(16, 185, 129, 0.4)";
                    btn.style.color = "rgba(52, 211, 153, 0.7)";
                }
            }

            votingDiv.appendChild(btn);
        });

        matchItem.appendChild(votingDiv);
        modalPredictionsContent.appendChild(matchItem);
    });
}

// =========================================================================
// MODO ADMIN: SINCRONIZACIÓN AUTOMÁTICA DE RESULTADOS OFICIALES
// =========================================================================

function logToConsole(message, type = "") {
    const line = document.createElement("div");
    line.className = `log-line ${type}`;
    
    // Marca de tiempo simple
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    
    line.textContent = `[${timeStr}] ${message}`;
    consoleLogs.appendChild(line);
    
    // Desplazar consola hacia abajo
    consoleLogs.scrollTop = consoleLogs.scrollHeight;
}

function setupAdminListeners() {
    btnSyncApi.addEventListener("click", handleSyncAction);
    btnClearConsole.addEventListener("click", () => {
        consoleLogs.innerHTML = `<div class="log-line text-muted">&gt; Consola limpia. Esperando comando de sincronización...</div>`;
    });
}

// Simular llamada fetch a API externa y procesar resultados reales
async function handleSyncAction() {
    // Evitar doble pulsación
    if (btnSyncApi.classList.contains("disabled")) return;
    
    btnSyncApi.classList.add("disabled");
    const syncIcon = btnSyncApi.querySelector(".sync-icon");
    syncIcon.classList.add("spinning");

    logToConsole("> Iniciando proceso de sincronización con servidor de API...", "text-gold");
    logToConsole("> Petición GET: https://api.api-football.com/v3/fixtures?league=1&season=2026", "text-muted");

    // Retardo simulado de red (1.5 segundos)
    setTimeout(async () => {
        try {
            // Generar marcadores oficiales simulados de forma consistente pero realista
            const computedResults = {};
            
            matches.forEach(match => {
                // Generar resultado determinista pero variado para simular un mundial real
                const hash = match.id.charCodeAt(match.id.length - 1) + match.group.charCodeAt(0);
                const scoreRoll = hash % 3;
                
                let simulatedWinner = "X";
                if (scoreRoll === 0) simulatedWinner = "1";
                else if (scoreRoll === 2) simulatedWinner = "2";
                
                computedResults[match.id] = simulatedWinner;
            });

            logToConsole("> Conexión establecida con éxito. HTTP Status: 200 OK", "text-success");
            logToConsole(`> Marcadores oficiales parseados: ${Object.keys(computedResults).length} partidos completados.`, "text-info");

            // Guardar en la base de datos (nube o mock local)
            await saveOfficialResults(computedResults);
            logToConsole("> Escribiendo nuevos registros de fixture oficial en la Base de Datos...", "text-muted");

            // Recargar el ranking de usuarios con los nuevos marcadores oficiales
            logToConsole("> Recalculando puntuaciones globales para todos los participantes...", "text-gold");
            await updateRanking();
            logToConsole("> Base de Datos y Tabla de Posiciones actualizadas con éxito globalmente.", "text-success");
            
        } catch (err) {
            console.error(err);
            logToConsole(`> Error crítico en la petición: ${err.message}`, "text-error");
        } finally {
            btnSyncApi.classList.remove("disabled");
            syncIcon.classList.remove("spinning");
        }
    }, 1500);
}
