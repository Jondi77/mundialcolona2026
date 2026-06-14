// CONFIGURACIÓN DE FIREBASE (Versión 8 CDN)
// COLOCA AQUÍ TU API KEY
const firebaseConfig = {
  apiKey: "TU_API_KEY_AQUÍ",
  authDomain: "TU_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://TU_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_PROJECT_ID.appspot.com",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};

// Variables globales de estado
let db = null;
let isFirebaseActive = false;
let currentUser = null; // { name: string, isGuest: boolean }
let fixture = [];
let participants = [];
let usersState = {}; // { [username]: { name: string, approved: boolean } }
let currentSelections = {}; // Temporales para el formulario activo

// Inicialización de Firebase con fallback a LocalStorage
try {
  if (typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "TU_API_KEY_AQUÍ") {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
    isFirebaseActive = true;
    console.log("Firebase conectado.");
  } else {
    console.log("Usando LocalStorage para persistencia de datos (Firebase inactivo).");
  }
} catch (e) {
  console.warn("Fallo Firebase, usando LocalStorage:", e);
}

// AL CARGAR EL DOCUMENTO
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM Cargado. Inicializando...");
  inicializarDatos();
  iniciarScrollytelling();
  iniciarCountdown();
  comprobarSesion();
  abrirTop5Bienvenida();

  // Registro del botón de administrador en el DOM
  const btnAdmin = document.getElementById("btn-admin");
  if (btnAdmin) {
    btnAdmin.addEventListener("click", () => {
      console.log("Click en Admin.");
      const pass = prompt("Ingrese la contraseña de Administrador:");
      if (pass === "admin2026") {
        openAdminModal();
      } else if (pass !== null) {
        showToast("Contraseña incorrecta.");
      }
    });
  } else {
    console.error("No se encontró el botón admin (#btn-admin).");
  }
});

// ==========================================
// SCROLL VIDEO INTERACTIVO (SCROLLYTELLING)
// ==========================================
function iniciarScrollytelling() {
  const video = document.getElementById('hero-video');
  if (!video) return;

  // Pausar reproducción automática
  video.pause();

  let targetTime = 0;
  let currentTime = 0;
  const lerpFactor = 0.1;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const scrollHeight = window.innerHeight * 1.5;
    const percent = Math.min(Math.max(scrollY / scrollHeight, 0), 1);

    if (video.duration) {
      targetTime = percent * video.duration;
    }

    // Optimización: Ocultar video mediante opacidad al scroll superior
    if (scrollY > window.innerHeight * 1.2) {
      video.style.opacity = '0';
      video.style.pointerEvents = 'none';
    } else {
      video.style.opacity = '1';
    }
  });

  function renderFrame() {
    if (video.duration) {
      currentTime += (targetTime - currentTime) * lerpFactor;
      if (Math.abs(currentTime - targetTime) > 0.005) {
        try {
          video.currentTime = Math.min(Math.max(currentTime, 0), video.duration - 0.05);
        } catch (e) {}
      }
    }
    requestAnimationFrame(renderFrame);
  }

  video.addEventListener('loadedmetadata', () => {
    if (video.duration) {
      targetTime = (window.scrollY / (window.innerHeight * 1.5)) * video.duration;
      currentTime = targetTime;
      video.currentTime = targetTime;
    }
  });

  requestAnimationFrame(renderFrame);
}

// ==========================================
// CONTROL DE DATOS (SEEDERS & PERSISTENCE)
// ==========================================
function inicializarDatos() {
  // Cargar Fixture
  const localFixture = localStorage.getItem("fixture_v2");
  if (localFixture) {
    fixture = JSON.parse(localFixture);
  } else {
    fixture = PARTIDOS_DATA;
    // Poner algunos marcadores iniciales ficticios para dar dinamismo
    fixture[0].resultadoReal = "L";  // México vs Sudáfrica -> Ganó Local
    fixture[1].resultadoReal = "E";  // Corea del Sur vs Chequia -> Empate
    localStorage.setItem("fixture_v2", JSON.stringify(fixture));
  }

  // Cargar Participantes
  const localParticipants = localStorage.getItem("participants_v2");
  if (localParticipants) {
    participants = JSON.parse(localParticipants);
  } else {
    participants = ["Colona", "Guillermo", "Jefferson", "Sofía", "Mateo"];
    localStorage.setItem("participants_v2", JSON.stringify(participants));
    sembrarPrediccionesFicticias();
  }

  // Cargar Estados de Aprobación
  const localUsersState = localStorage.getItem("users_state_v2");
  if (localUsersState) {
    usersState = JSON.parse(localUsersState);
  } else {
    // Sembrar estados aprobados para los usuarios semilla
    usersState = {
      "Colona": { name: "Colona", approved: true },
      "Guillermo": { name: "Guillermo", approved: true },
      "Jefferson": { name: "Jefferson", approved: true },
      "Sofía": { name: "Sofía", approved: true },
      "Mateo": { name: "Mateo", approved: true }
    };
    localStorage.setItem("users_state_v2", JSON.stringify(usersState));
  }

  // Recálculo del pozo y posiciones
  recalcularRankingYPuntos();
  renderPartidosHoy();
  renderGroups();
}

function sembrarPrediccionesFicticias() {
  const outcomes = ['L', 'E', 'V'];
  participants.forEach(user => {
    const userPreds = {};
    fixture.forEach(match => {
      // Predicciones pseudo-aleatorias deterministas basadas en el ID y el nombre
      const idx = (match.id + user.length) % 3;
      userPreds[match.id] = outcomes[idx];
    });
    localStorage.setItem(`predictions_v2_${user}`, JSON.stringify(userPreds));
  });
}

// ==========================================
// CÁLCULO DEL SISTEMA DE PUNTOS & RANKING
// ==========================================
function calcularPuntosUsuario(userPredictions) {
  let puntos = 0;
  let aciertos = 0;

  fixture.forEach(match => {
    if (match.resultadoReal !== null) {
      const pred = userPredictions[match.id];
      if (pred && (pred === 'L' || pred === 'E' || pred === 'V')) {
        if (pred === match.resultadoReal) {
          puntos += 1;
          aciertos += 1;
        }
      }
    }
  });

  // El total de partidos disputados con resultados reales registrados por el administrador
  const partidosJugadosConResultado = fixture.filter(m => m.resultadoReal !== null).length;
  const exito = partidosJugadosConResultado > 0 ? Math.round((aciertos / partidosJugadosConResultado) * 100) : 0;

  return { puntos, aciertos, exito };
}

function recalcularRankingYPuntos() {
  const rankingList = [];
  let approvedCount = 0;

  // Contar aprobados para el pozo
  for (let key in usersState) {
    if (usersState[key] && usersState[key].approved) {
      approvedCount++;
    }
  }

  participants.forEach(name => {
    const isApproved = usersState[name] && usersState[name].approved;
    // Solo los usuarios aprobados por el administrador entran en el ranking público
    if (isApproved) {
      const predictions = JSON.parse(localStorage.getItem(`predictions_v2_${name}`)) || {};
      const res = calcularPuntosUsuario(predictions);
      rankingList.push({
        name: name,
        aciertos: res.aciertos,
        exito: res.exito,
        puntos: res.puntos
      });
    }
  });

  // Ordenar: 1. Puntos (Desc), 2. % Éxito (Desc), 3. Nombre (Asc)
  rankingList.sort((a, b) => {
    if (b.puntos !== a.puntos) return b.puntos - a.puntos;
    if (b.exito !== a.exito) return b.exito - a.exito;
    return a.name.localeCompare(b.name);
  });

  localStorage.setItem("ranking_v2", JSON.stringify(rankingList));

  // Renderizar
  renderRankingTable(rankingList);
  renderRankingPopupTable(rankingList);
  updatePrizePool(approvedCount);
}

function renderRankingTable(rankingList) {
  const tbody = document.getElementById("ranking-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  rankingList.forEach((user, index) => {
    const tr = document.createElement("tr");

    if (currentUser && currentUser.name === user.name) {
      tr.style.background = "rgba(212,175,55,0.08)";
      tr.style.borderLeft = "3px solid var(--gold)";
    }

    const medalla = index === 0 ? "🥇" : (index === 1 ? "🥈" : (index === 2 ? "🥉" : ""));
    const posicionText = medalla ? `${medalla} ${index + 1}` : `${index + 1}`;

    tr.innerHTML = `
      <td><strong>${posicionText}</strong></td>
      <td><strong>${user.name}</strong> ${currentUser && currentUser.name === user.name ? "(Tú)" : ""}</td>
      <td style="text-align:center;">${user.aciertos}/${fixture.length}</td>
      <td style="text-align:center;">${user.exito}%</td>
      <td style="text-align:center;color:var(--gold-light);font-weight:700;">${user.puntos} PTS</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderRankingPopupTable(rankingList) {
  const tbody = document.getElementById("ranking-popup-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  const top5 = rankingList.slice(0, 5);
  top5.forEach((user, index) => {
    const tr = document.createElement("tr");
    const medalla = index === 0 ? "🥇" : (index === 1 ? "🥈" : (index === 2 ? "🥉" : ""));
    const posicionText = medalla ? medalla : `${index + 1}`;

    tr.innerHTML = `
      <td style="text-align:center;"><strong>${posicionText}</strong></td>
      <td><strong>${user.name}</strong></td>
      <td style="text-align:center;">${user.aciertos}/${fixture.length}</td>
      <td style="text-align:center;color:var(--gold-light);font-weight:700;">${user.puntos} PTS</td>
    `;
    tbody.appendChild(tr);
  });
}

function updatePrizePool(approvedCount) {
  // Pozo = $20 por participante aprobado
  const totalVal = approvedCount * 20.00;

  const pozoValorEl = document.getElementById("pozo-valor");
  if (pozoValorEl) pozoValorEl.innerText = totalVal.toFixed(2);

  const pozo1lugarEl = document.getElementById("pozo-1lugar");
  if (pozo1lugarEl) pozo1lugarEl.innerText = "$ " + totalVal.toFixed(2);
}

// ==========================================
// RENDERIZADO DE PARTIDOS DESTACADOS & GRUPOS
// ==========================================
function renderPartidosHoy() {
  const container = document.getElementById('partidos-hoy-container');
  if (!container) return;
  container.innerHTML = '';

  // Mostrar partidos 1 (México-Sudáfrica), 2 (Corea-Chequia), 20 (Australia-Turquía)
  const featuredMatches = fixture.filter(m => m.id === 1 || m.id === 2 || m.id === 20);

  featuredMatches.forEach(match => {
    const card = document.createElement('div');
    card.className = 'partido-hoy-card';

    let markerHtml = `<span class="partido-vs-badge">VS</span>`;
    if (match.resultadoReal !== null) {
      let resultText = "Empate";
      if (match.resultadoReal === 'L') resultText = `Gana ${match.local.name}`;
      else if (match.resultadoReal === 'V') resultText = `Gana ${match.visitante.name}`;
      markerHtml = `<span class="partido-marcador-real">${resultText}</span>`;
    }

    card.innerHTML = `
      <div class="partido-team-col">
        <img src="https://flagcdn.com/48x36/${match.local.code}.png" alt="${match.local.name}">
        <span class="partido-team-name">${match.local.name}</span>
      </div>
      <div class="partido-vs-col">
        ${markerHtml}
        <span class="partido-hoy-time">${match.fecha} - ${match.hora}</span>
      </div>
      <div class="partido-team-col">
        <img src="https://flagcdn.com/48x36/${match.visitante.code}.png" alt="${match.visitante.name}">
        <span class="partido-team-name">${match.visitante.name}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderGroups() {
  // Resetear estadísticas para el recálculo
  for (let grp in GROUPS_DATA) {
    GROUPS_DATA[grp].forEach(team => {
      team.pj = 0; team.pg = 0; team.pe = 0; team.pp = 0; team.pts = 0;
    });
  }

  // Recalcular estadísticas del grupo basado en resultadoReal (L, E, V)
  fixture.forEach(match => {
    if (match.resultadoReal !== null) {
      const outcome = match.resultadoReal;
      const group = match.grupo;

      const teamL = GROUPS_DATA[group].find(t => t.name === match.local.name);
      const teamV = GROUPS_DATA[group].find(t => t.name === match.visitante.name);

      if (teamL && teamV) {
        teamL.pj += 1;
        teamV.pj += 1;

        if (outcome === 'L') {
          teamL.pg += 1;
          teamL.pts += 3;
          teamV.pp += 1;
        } else if (outcome === 'V') {
          teamV.pg += 1;
          teamV.pts += 3;
          teamL.pp += 1;
        } else if (outcome === 'E') {
          teamL.pe += 1;
          teamL.pts += 1;
          teamV.pe += 1;
          teamV.pts += 1;
        }
      }
    }
  });

  // Ordenar grupos por puntos y luego victorias
  for (let grp in GROUPS_DATA) {
    GROUPS_DATA[grp].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.pg !== a.pg) return b.pg - a.pg;
      return a.name.localeCompare(b.name);
    });
  }

  const container = document.getElementById('grupos-grid');
  if (!container) return;
  container.innerHTML = '';

  for (let grp in GROUPS_DATA) {
    const card = document.createElement('div');
    card.className = 'grupo-card';

    let html = `
      <div class="grupo-header">GRUPO ${grp}</div>
      <table class="grupo-table">
        <thead>
          <tr>
            <th>Equipo</th>
            <th>PJ</th>
            <th>G-E-P</th>
            <th>PTS</th>
          </tr>
        </thead>
        <tbody>
    `;

    GROUPS_DATA[grp].forEach(team => {
      html += `
        <tr>
          <td>
            <img src="https://flagcdn.com/20x15/${team.code}.png" alt="${team.name}">
            <span>${team.name}</span>
          </td>
          <td>${team.pj}</td>
          <td>${team.pg}-${team.pe}-${team.pp}</td>
          <td><strong>${team.pts}</strong></td>
        </tr>
      `;
    });

    html += `
        </tbody>
      </table>
    `;
    card.innerHTML = html;
    container.appendChild(card);
  }
}

// ==========================================
// FLUJO DE LOGIN / REGISTRO
// ==========================================
function comprobarSesion() {
  const sesion = localStorage.getItem("sesion_usuario_v2");
  if (sesion) {
    currentUser = JSON.parse(sesion);
    renderPredicciones();
  } else {
    currentUser = null;
    renderLoginForm();
  }
}

function renderLoginForm() {
  const container = document.getElementById("pronostico-content");
  if (!container) return;

  container.innerHTML = `
    <div class="pronostico-login-card fade-up">
      <h3 style="font-family: 'Bebas Neue', sans-serif; font-size: 2rem; margin-bottom: 0.5rem; color: var(--gold-light); letter-spacing: 1px;">INGRESA A LA POLLA</h3>
      <p style="font-size: 0.95rem; color: var(--gray); margin-bottom: 1.5rem;">Ingresa tu nombre para registrar tus predicciones. (Límite: 50 caracteres)</p>
      <input type="text" id="login-username" class="login-input" placeholder="Nombre completo" maxlength="50">
      <div class="login-actions">
        <button class="btn-login-submit" onclick="loginUsuario()">📋 Guardar y Registrarse</button>
        <button class="btn-login-guest" onclick="loginInvitado()">👀 Entrar como Invitado (Solo Lectura)</button>
      </div>
    </div>
  `;
}

function loginUsuario() {
  const input = document.getElementById("login-username");
  if (!input) return;
  const username = input.value.trim();

  if (!username) {
    showToast("Por favor, ingresa tu nombre para continuar.");
    return;
  }

  if (username.toLowerCase() === "invitado" || username.toLowerCase() === "admin") {
    showToast("Ese nombre no está permitido. Por favor usa otro.");
    return;
  }

  currentUser = { name: username, isGuest: false };
  localStorage.setItem("sesion_usuario_v2", JSON.stringify(currentUser));

  // Registrar en lista global de participantes
  if (!participants.includes(username)) {
    participants.push(username);
    localStorage.setItem("participants_v2", JSON.stringify(participants));
  }

  // Registrar estado de aprobación inicial como false (debe ser aprobado por admin)
  if (!usersState[username]) {
    usersState[username] = { name: username, approved: false };
    localStorage.setItem("users_state_v2", JSON.stringify(usersState));
  }

  showToast(`¡Registrado con éxito, ${username}! Tu usuario está pendiente de aprobación.`);
  recalcularRankingYPuntos();
  renderPredicciones();
}

function loginInvitado() {
  currentUser = { name: "Invitado", isGuest: true };
  localStorage.setItem("sesion_usuario_v2", JSON.stringify(currentUser));
  showToast("Has ingresado en Modo Invitado (Solo Lectura).");
  renderPredicciones();
}

function logoutUsuario() {
  localStorage.removeItem("sesion_usuario_v2");
  currentUser = null;
  currentSelections = {};
  comprobarSesion();
  recalcularRankingYPuntos();
  showToast("Sesión cerrada.");
}

// ==========================================
// RENDERIZADO Y ENVÍO DE PRONÓSTICOS (TOGGLES DORADOS)
// ==========================================
function renderPredicciones() {
  const container = document.getElementById("pronostico-content");
  if (!container) return;

  // Cargar predicciones del usuario
  const savedPreds = JSON.parse(localStorage.getItem(`predictions_v2_${currentUser.name}`)) || {};
  currentSelections = { ...savedPreds };

  let html = "";

  // Banner informativo del usuario
  if (currentUser.isGuest) {
    html += `
      <div class="guest-notif-bar fade-up">
        <span>👀 Estás visualizando la polla como <strong>Invitado (Solo Lectura)</strong>.</span>
        <button class="btn-salir-guest" onclick="logoutUsuario()">Iniciar Sesión</button>
      </div>
    `;
  } else {
    const isApproved = usersState[currentUser.name] && usersState[currentUser.name].approved;
    const approvalStatusText = isApproved 
      ? `<span class="badge-approved">Aprobado</span>` 
      : `<span class="badge-pending">Pendiente de Aprobación de Pago</span>`;

    html += `
      <div class="guest-notif-bar fade-up" style="background: rgba(255, 255, 255, 0.02); border-color: rgba(255, 255, 255, 0.05); color: var(--white); flex-direction:column; gap:0.5rem; align-items:flex-start;">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <span>👋 ¡Hola, <strong>${currentUser.name}</strong>!</span>
          <button class="btn-salir-guest" onclick="logoutUsuario()">Cerrar Sesión</button>
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem; font-size:0.85rem; margin-top:0.2rem;">
          <span>Estado:</span> ${approvalStatusText}
        </div>
      </div>
    `;
  }

  // Lista de los 72 partidos
  fixture.forEach(match => {
    const selectedOutcome = currentSelections[match.id] || null;
    const isDisabled = currentUser.isGuest ? "disabled" : "";

    const localSelected = selectedOutcome === 'L' ? 'selected' : '';
    const drawSelected = selectedOutcome === 'E' ? 'selected' : '';
    const visitanteSelected = selectedOutcome === 'V' ? 'selected' : '';

    html += `
      <div class="match-card fade-up">
        <div class="match-meta-row">
          <span>Grupo ${match.grupo}</span>
          <span>${match.fecha} - ${match.hora}</span>
          <span>${match.estadio}</span>
        </div>
        <div class="match-main-row">
          <div class="match-teams-display">
            <div class="match-team team-local">
              <span class="match-team-name">${match.local.name}</span>
              <img src="https://flagcdn.com/32x24/${match.local.code}.png" alt="${match.local.name}">
            </div>
            <span class="match-vs-divider">VS</span>
            <div class="match-team team-visitante">
              <img src="https://flagcdn.com/32x24/${match.visitante.code}.png" alt="${match.visitante.name}">
              <span class="match-team-name">${match.visitante.name}</span>
            </div>
          </div>

          <!-- Botones de predicción de 3 opciones -->
          <div class="prediction-options">
            <button class="prediction-btn ${localSelected}" 
                    data-match-id="${match.id}" 
                    data-outcome="L"
                    onclick="selectPrediction(${match.id}, 'L')"
                    ${isDisabled}>
              Gana Local
            </button>
            <button class="prediction-btn ${drawSelected}" 
                    data-match-id="${match.id}" 
                    data-outcome="E"
                    onclick="selectPrediction(${match.id}, 'E')"
                    ${isDisabled}>
              Empate
            </button>
            <button class="prediction-btn ${visitanteSelected}" 
                    data-match-id="${match.id}" 
                    data-outcome="V"
                    onclick="selectPrediction(${match.id}, 'V')"
                    ${isDisabled}>
              Gana Visitante
            </button>
          </div>
        </div>
      </div>
    `;
  });

  // Botón de guardado
  const submitText = currentUser.isGuest ? "❌ MODO INVITADO (SOLO LECTURA)" : "⚽ Guardar mi Pronóstico";
  const isSubmitDisabled = currentUser.isGuest ? "disabled" : "";

  html += `
    <button class="btn-submit-predictions" onclick="guardarPredicciones()" ${isSubmitDisabled}>
      ${submitText}
    </button>
  `;

  container.innerHTML = html;
}

function selectPrediction(matchId, outcome) {
  if (currentUser.isGuest) return;

  // Registrar selección
  currentSelections[matchId] = outcome;

  // Actualizar UI
  const buttons = document.querySelectorAll(`[data-match-id="${matchId}"].prediction-btn`);
  buttons.forEach(btn => {
    const btnOutcome = btn.getAttribute("data-outcome");
    if (btnOutcome === outcome) {
      btn.classList.add("selected");
    } else {
      btn.classList.remove("selected");
    }
  });
}

function guardarPredicciones() {
  if (currentUser.isGuest) return;

  // Validar que se hayan completado los 72 partidos
  let allFilled = true;
  fixture.forEach(match => {
    const pred = currentSelections[match.id];
    if (!pred || (pred !== 'L' && pred !== 'E' && pred !== 'V')) {
      allFilled = false;
    }
  });

  if (!allFilled) {
    showToast("Por favor, selecciona el resultado para todos los partidos de la lista (72).");
    return;
  }

  // Guardar predicciones en almacenamiento local
  localStorage.setItem(`predictions_v2_${currentUser.name}`, JSON.stringify(currentSelections));

  // Actualizar base de datos de Firebase si está conectada
  if (isFirebaseActive) {
    db.ref(`predictions_v2/${currentUser.name}`).set(currentSelections);
    db.ref(`participants_v2`).set(participants);
    db.ref(`users_state_v2`).set(usersState);
  }

  recalcularRankingYPuntos();

  // Abrir Modal de Éxito
  const modalNombre = document.getElementById("modal-nombre");
  if (modalNombre) modalNombre.innerText = currentUser.name;

  const modal = document.getElementById("success-modal");
  if (modal) modal.style.display = "flex";
}

// ==========================================
// MÓDULO ADMINISTRADOR (PAGOS Y RESULTADOS)
// ==========================================
function openAdminModal() {
  const modal = document.getElementById("admin-modal");
  if (!modal) {
    console.error("ADMIN: modal elemento 'admin-modal' no encontrado.");
    return;
  }
  console.log("ADMIN: Abriendo modal de control.");
  switchAdminTab('users');
  modal.classList.add("active");
  modal.style.display = "flex";
}

function closeAdminModal() {
  const modal = document.getElementById("admin-modal");
  if (modal) {
    modal.classList.remove("active");
    modal.style.display = "none";
  }
}

function switchAdminTab(tabName) {
  const tabUsers = document.getElementById("admin-tab-users");
  const tabMatches = document.getElementById("admin-tab-matches");
  const secUsers = document.getElementById("admin-users-section");
  const secMatches = document.getElementById("admin-matches-section");

  if (tabName === 'users') {
    tabUsers.classList.add('active');
    tabMatches.classList.remove('active');
    secUsers.style.display = 'block';
    secMatches.style.display = 'none';
    renderAdminUsersTable();
  } else if (tabName === 'matches') {
    tabUsers.classList.remove('active');
    tabMatches.classList.add('active');
    secUsers.style.display = 'none';
    secMatches.style.display = 'block';
    renderAdminMatchesTable();
  }
}

// RENDER TAB 1: Aprobación de Usuarios
function renderAdminUsersTable() {
  const tbody = document.getElementById("admin-users-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  participants.forEach(user => {
    const isApproved = usersState[user] && usersState[user].approved;
    const statusText = isApproved ? "Aprobado" : "Pendiente";
    const statusClass = isApproved ? "badge-approved" : "badge-pending";
    const btnText = isApproved ? "Quitar Aprobación" : "Aprobar (Pagó)";
    const btnClass = isApproved ? "btn-approve-toggle active" : "btn-approve-toggle";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${user}</strong></td>
      <td style="text-align:center;"><span class="${statusClass}">${statusText}</span></td>
      <td style="text-align:center;">
        <button class="${btnClass}" onclick="toggleUserApproval('${user}')">${btnText}</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function toggleUserApproval(username) {
  if (!usersState[username]) {
    usersState[username] = { name: username, approved: false };
  }
  
  // Cambiar estado
  usersState[username].approved = !usersState[username].approved;
  
  // Guardar
  localStorage.setItem("users_state_v2", JSON.stringify(usersState));
  
  if (isFirebaseActive) {
    db.ref("users_state_v2").set(usersState);
  }

  showToast(`Estado de ${username} actualizado.`);
  renderAdminUsersTable();
  recalcularRankingYPuntos();
}

// RENDER TAB 2: Resultados Oficiales
function renderAdminMatchesTable() {
  const tbody = document.getElementById("admin-matches-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  const filterGroup = document.getElementById("admin-filter-group").value;

  // Filtrar fixture según el selector
  const matchesToRender = filterGroup === "ALL" 
    ? fixture 
    : fixture.filter(m => m.grupo === filterGroup);

  matchesToRender.forEach(match => {
    const isL = match.resultadoReal === 'L' ? 'selected' : '';
    const isE = match.resultadoReal === 'E' ? 'selected' : '';
    const isV = match.resultadoReal === 'V' ? 'selected' : '';

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div style="display:flex; align-items:center; gap:0.5rem; font-family:'Barlow Condensed',sans-serif; font-size:1rem; font-weight:600;">
          <img src="https://flagcdn.com/24x18/${match.local.code}.png" style="border-radius:2px;">
          <span>${match.local.name}</span>
          <span style="color:var(--gold);">vs</span>
          <span>${match.visitante.name}</span>
          <img src="https://flagcdn.com/24x18/${match.visitante.code}.png" style="border-radius:2px;">
        </div>
        <div style="font-size:0.75rem; color:var(--gray); margin-top:0.2rem;">${match.fecha} - ${match.estadio}</div>
      </td>
      <td style="text-align:center; font-family:'Barlow Condensed',sans-serif; font-size:1.1rem; font-weight:600;">Grupo ${match.grupo}</td>
      <td style="text-align:center;">
        <div style="display:flex; gap:0.3rem; justify-content:center;">
          <button class="admin-outcome-btn ${isL}" onclick="setAdminOutcome(${match.id}, 'L')">L</button>
          <button class="admin-outcome-btn ${isE}" onclick="setAdminOutcome(${match.id}, 'E')">E</button>
          <button class="admin-outcome-btn ${isV}" onclick="setAdminOutcome(${match.id}, 'V')">V</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function setAdminOutcome(matchId, outcome) {
  const match = fixture.find(m => m.id === matchId);
  if (match) {
    // Si hace click en la opción previamente seleccionada, se limpia (toggle a pendiente)
    if (match.resultadoReal === outcome) {
      match.resultadoReal = null;
    } else {
      match.resultadoReal = outcome;
    }
    renderAdminMatchesTable();
  }
}

function guardarResultadosAdmin() {
  // Guardar en almacenamiento local
  localStorage.setItem("fixture_v2", JSON.stringify(fixture));

  // Actualizar Firebase
  if (isFirebaseActive) {
    db.ref("fixture_v2").set(fixture);
    db.ref("users_state_v2").set(usersState);
  }

  // Recalcular puntos, ranking y actualizar las tablas del torneo
  recalcularRankingYPuntos();
  renderPartidosHoy();
  renderGroups();
  
  if (currentUser) {
    renderPredicciones();
  }

  closeAdminModal();
  showToast("Base de datos y ranking recalculado con éxito.");
}

// ==========================================
// TOASTS, MODALES, COUNTDOWN & AUXILIARES
// ==========================================
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.innerText = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function closeModal() {
  const modal = document.getElementById("success-modal");
  if (modal) modal.style.display = "none";
}

function closeRankingPopup() {
  const popup = document.getElementById("ranking-popup");
  if (popup) popup.classList.remove("active");
}

function openInstructionsModal() {
  const modal = document.getElementById("instructions-modal");
  if (modal) modal.style.display = "flex";
}

function closeInstructionsModal() {
  const modal = document.getElementById("instructions-modal");
  if (modal) modal.style.display = "none";
}

function descargarComprobante() {
  if (!currentUser || currentUser.isGuest) {
    showToast("No disponible en Modo Invitado.");
    return;
  }

  const userPreds = JSON.parse(localStorage.getItem(`predictions_v2_${currentUser.name}`)) || {};
  
  let txt = `==================================================\n`;
  txt += `           COMPROBANTE DE PRONÓSTICOS\n`;
  txt += `             POLLA MUNDIALISTA 2026\n`;
  txt += `==================================================\n`;
  txt += `Participante: ${currentUser.name}\n`;
  txt += `Fecha de Registro: ${new Date().toLocaleString()}\n`;
  txt += `Administrador: Colona\n`;
  txt += `Total de Partidos Pronosticados: ${fixture.length}\n`;
  txt += `--------------------------------------------------\n`;
  txt += `Tus predicciones:\n\n`;

  fixture.forEach(match => {
    const pred = userPreds[match.id];
    let predStr = "-";
    if (pred === 'L') predStr = `Gana ${match.local.name}`;
    else if (pred === 'E') predStr = "Empate";
    else if (pred === 'V') predStr = `Gana ${match.visitante.name}`;

    txt += `[Grupo ${match.grupo}] ${match.local.name} vs ${match.visitante.name} -> Pronóstico: ${predStr}\n`;
  });

  txt += `==================================================\n`;
  txt += `Guarda este documento como respaldo oficial de tu\n`;
  txt += `participación.\n`;
  txt += `==================================================\n`;

  const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Comprobante_v2_${currentUser.name}.txt`;
  a.click();
}

const targetDate = new Date("June 28, 2026 17:00:00").getTime();

function iniciarCountdown() {
  const cdFase = document.getElementById("cd-fase-label");
  if (cdFase) cdFase.innerText = "Fase de Grupos (Cierre: 28 Jun)";

  function tick() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      document.getElementById("cd-days").innerText = "00";
      document.getElementById("cd-hours").innerText = "00";
      document.getElementById("cd-mins").innerText = "00";
      document.getElementById("cd-secs").innerText = "00";
      return;
    }

    const d = Math.floor(distance / (1000 * 60 * 60 * 24));
    const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("cd-days").innerText = String(d).padStart(2, '0');
    document.getElementById("cd-hours").innerText = String(h).padStart(2, '0');
    document.getElementById("cd-mins").innerText = String(m).padStart(2, '0');
    document.getElementById("cd-secs").innerText = String(s).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

function cerrarNotif() {
  const banner = document.getElementById("notif-banner");
  if (banner) banner.style.display = "none";
  document.body.classList.remove("has-notif");
}

function abrirTop5Bienvenida() {
  const popup = document.getElementById("ranking-popup");
  if (!popup) return;

  setTimeout(() => {
    popup.classList.add("active");
  }, 1200);
}
