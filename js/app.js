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

// Inicialización de Firebase con fallback a LocalStorage
try {
  if (typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "TU_API_KEY_AQUÍ") {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
    isFirebaseActive = true;
    console.log("Firebase Realtime Database conectado exitosamente.");
  } else {
    console.log("Firebase no configurado o CDN ausente. Usando almacenamiento local (LocalStorage).");
  }
} catch (e) {
  console.warn("Error inicializando Firebase, usando fallback LocalStorage:", e);
}

// AL CARGAR EL DOCUMENTO
document.addEventListener("DOMContentLoaded", () => {
  inicializarDatos();
  iniciarScrollytelling();
  iniciarCountdown();
  comprobarSesion();
  abrirTop5Bienvenida();
});

// ==========================================
// SCROLL VIDEO INTERACTIVO (SCROLLYTELLING)
// ==========================================
function iniciarScrollytelling() {
  const video = document.getElementById('hero-video');
  if (!video) return;

  // Forzar pausa para que el scroll controle la reproducción
  video.pause();

  let targetTime = 0;
  let currentTime = 0;
  const lerpFactor = 0.1; // Suavidad de la transición

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const scrollHeight = window.innerHeight * 1.5; // Distancia de scroll para recorrer el video
    const percent = Math.min(Math.max(scrollY / scrollHeight, 0), 1);

    if (video.duration) {
      targetTime = percent * video.duration;
    }

    // Optimización: ocultar el video cuando ya no es visible
    if (scrollY > window.innerHeight * 1.2) {
      video.style.opacity = '0';
      video.style.pointerEvents = 'none';
    } else {
      video.style.opacity = '1';
    }
  });

  // Loop de renderizado para interpolación suave
  function renderFrame() {
    if (video.duration) {
      // Lerp formula
      currentTime += (targetTime - currentTime) * lerpFactor;
      
      // Evitar actualizaciones microscópicas innecesarias
      if (Math.abs(currentTime - targetTime) > 0.005) {
        try {
          // Asegurar rango válido
          video.currentTime = Math.min(Math.max(currentTime, 0), video.duration - 0.05);
        } catch (e) {
          // Ignorar errores temporales de carga de buffer
        }
      }
    }
    requestAnimationFrame(renderFrame);
  }

  // Escuchar metadatos cargados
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
// CONTROL DE DATOS Y BASE DE DATOS
// ==========================================

// Inicializar base de datos con semillas (seeders) si está vacía
function inicializarDatos() {
  // Cargar Fixture
  const localFixture = localStorage.getItem("fixture");
  if (localFixture) {
    fixture = JSON.parse(localFixture);
  } else {
    // Semilla inicial del fixture (partidos.js)
    fixture = PARTIDOS_DATA;
    // Poner algunos marcadores iniciales por defecto para mostrar datos
    fixture[0].golesLocal = 2; // México 2 - 1 Italia
    fixture[0].golesVisitante = 1;
    fixture[1].golesLocal = 1; // EE.UU. 1 - 1 Colombia
    fixture[1].golesVisitante = 1;
    fixture[2].golesLocal = 0; // Canadá 0 - 2 Chile
    fixture[2].golesVisitante = 2;
    localStorage.setItem("fixture", JSON.stringify(fixture));
  }

  // Cargar Participantes
  const localParticipants = localStorage.getItem("participants");
  if (localParticipants) {
    participants = JSON.parse(localParticipants);
  } else {
    // Participantes iniciales con predicciones preestablecidas para dar vida al ranking
    participants = ["Colona", "Guillermo", "Jefferson", "Sofía", "Mateo"];
    localStorage.setItem("participants", JSON.stringify(participants));

    // Sembrar predicciones ficticias para los usuarios iniciales
    sembrarPrediccionesFicticias();
  }

  // Renderizar vistas iniciales
  recalcularRankingYPuntos();
  renderPartidosHoy();
  renderGroups();
}

// Guarda predicciones por defecto para los participantes semilla
function sembrarPrediccionesFicticias() {
  const prediccionesDemo = {
    "Colona": {
      1: { local: 2, visitante: 1 }, // Acierto (México gana) -> +1
      2: { local: 1, visitante: 1 }, // Acierto (Empate) -> +1
      3: { local: 1, visitante: 3 }, // Acierto (Chile gana) -> +1
      4: { local: 2, visitante: 0 },
      5: { local: 1, visitante: 0 },
      6: { local: 3, visitante: 1 },
      7: { local: 2, visitante: 2 },
      8: { local: 1, visitante: 0 },
      9: { local: 2, visitante: 1 },
      10: { local: 2, visitante: 0 },
      11: { local: 1, visitante: 0 },
      12: { local: 3, visitante: 1 }
    },
    "Guillermo": {
      1: { local: 1, visitante: 0 }, // Acierto (México gana) -> +1
      2: { local: 2, visitante: 0 }, // Falla -> 0
      3: { local: 0, visitante: 1 }, // Acierto (Chile gana) -> +1
      4: { local: 1, visitante: 1 },
      5: { local: 2, visitante: 1 },
      6: { local: 2, visitante: 0 },
      7: { local: 1, visitante: 3 },
      8: { local: 0, visitante: 2 },
      9: { local: 1, visitante: 1 },
      10: { local: 1, visitante: 1 },
      11: { local: 0, visitante: 2 },
      12: { local: 2, visitante: 0 }
    },
    "Jefferson": {
      1: { local: 0, visitante: 2 }, // Falla -> 0
      2: { local: 2, visitante: 2 }, // Acierto (Empate) -> +1
      3: { local: 1, visitante: 1 }, // Falla -> 0
      4: { local: 0, visitante: 3 },
      5: { local: 3, visitante: 0 },
      6: { local: 1, visitante: 1 },
      7: { local: 0, visitante: 2 },
      8: { local: 2, visitante: 1 },
      9: { local: 0, visitante: 2 },
      10: { local: 0, visitante: 1 },
      11: { local: 1, visitante: 1 },
      12: { local: 1, visitante: 2 }
    },
    "Sofía": {
      1: { local: 1, visitante: 1 }, // Falla -> 0
      2: { local: 1, visitante: 1 }, // Acierto (Empate) -> +1
      3: { local: 0, visitante: 2 }, // Acierto (Chile gana) -> +1
      4: { local: 2, visitante: 1 },
      5: { local: 2, visitante: 0 },
      6: { local: 2, visitante: 1 },
      7: { local: 1, visitante: 1 },
      8: { local: 3, visitante: 1 },
      9: { local: 1, visitante: 0 },
      10: { local: 2, visitante: 1 },
      11: { local: 1, visitante: 2 },
      12: { local: 2, visitante: 1 }
    },
    "Mateo": {
      1: { local: 3, visitante: 0 }, // Acierto (México gana) -> +1
      2: { local: 0, visitante: 2 }, // Falla -> 0
      3: { local: 2, visitante: 2 }, // Falla -> 0
      4: { local: 1, visitante: 2 },
      5: { local: 1, visitante: 1 },
      6: { local: 0, visitante: 2 },
      7: { local: 0, visitante: 0 },
      8: { local: 1, visitante: 1 },
      9: { local: 1, visitante: 2 },
      10: { local: 3, visitante: 0 },
      11: { local: 2, visitante: 1 },
      12: { local: 0, visitante: 0 }
    }
  };

  for (let user in prediccionesDemo) {
    localStorage.setItem(`predictions_${user}`, JSON.stringify(prediccionesDemo[user]));
  }
}

// ==========================================
// CÁLCULO DEL SISTEMA DE PUNTOS & RANKING
// ==========================================

// Algoritmo: 1 punto por acierto de resultado (1, X, 2), 0 puntos si falla.
function calcularPuntosUsuario(userPredictions) {
  let puntos = 0;
  let aciertos = 0;
  let partidosJugadosConResultado = 0;

  fixture.forEach(match => {
    // Si el partido ya tiene resultado oficial registrado por el admin
    if (match.golesLocal !== null && match.golesVisitante !== null) {
      partidosJugadosConResultado++;

      const pred = userPredictions[match.id];
      // Validar que el usuario haya hecho una predicción válida
      if (pred && pred.local !== undefined && pred.visitante !== undefined && pred.local !== null && pred.visitante !== null && pred.local !== "" && pred.visitante !== "") {
        const glReal = parseInt(match.golesLocal);
        const gvReal = parseInt(match.golesVisitante);
        const glPred = parseInt(pred.local);
        const gvPred = parseInt(pred.visitante);

        // Determinar resultado real (L: Gana Local, V: Gana Visitante, E: Empate)
        let resultadoReal = "E";
        if (glReal > gvReal) resultadoReal = "L";
        else if (glReal < gvReal) resultadoReal = "V";

        // Determinar predicción del usuario
        let resultadoPred = "E";
        if (glPred > gvPred) resultadoPred = "L";
        else if (glPred < gvPred) resultadoPred = "V";

        // Comparar
        if (resultadoReal === resultadoPred) {
          puntos += 1;
          aciertos += 1;
        }
      }
    }
  });

  const exito = partidosJugadosConResultado > 0 ? Math.round((aciertos / partidosJugadosConResultado) * 100) : 0;

  return { puntos, aciertos, exito };
}

// Recalcular la tabla de posiciones del Ranking
function recalcularRankingYPuntos() {
  const rankingList = [];

  participants.forEach(name => {
    const predictions = JSON.parse(localStorage.getItem(`predictions_${name}`)) || {};
    const res = calcularPuntosUsuario(predictions);
    rankingList.push({
      name: name,
      aciertos: res.aciertos,
      exito: res.exito,
      puntos: res.puntos
    });
  });

  // Ordenar: 1. Puntos (Desc), 2. % Éxito (Desc), 3. Nombre (Asc)
  rankingList.sort((a, b) => {
    if (b.puntos !== a.puntos) {
      return b.puntos - a.puntos;
    }
    if (b.exito !== a.exito) {
      return b.exito - a.exito;
    }
    return a.name.localeCompare(b.name);
  });

  // Guardar en Storage el ranking procesado
  localStorage.setItem("ranking", JSON.stringify(rankingList));

  // Renderizar tablas
  renderRankingTable(rankingList);
  renderRankingPopupTable(rankingList);
  updatePrizePool(rankingList);
}

// Renderizar tabla principal
function renderRankingTable(rankingList) {
  const tbody = document.getElementById("ranking-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  rankingList.forEach((user, index) => {
    const tr = document.createElement("tr");
    
    // Resaltar al usuario logueado en la tabla
    if (currentUser && currentUser.name === user.name) {
      tr.style.background = "rgba(212,175,55,0.08)";
      tr.style.borderLeft = "3px solid var(--gold)";
    }

    const medalla = index === 0 ? "🥇" : (index === 1 ? "🥈" : (index === 2 ? "🥉" : ""));
    const posicionText = medalla ? `${medalla} ${index + 1}` : `${index + 1}`;

    tr.innerHTML = `
      <td><strong>${posicionText}</strong></td>
      <td><strong>${user.name}</strong> ${currentUser && currentUser.name === user.name ? "(Tú)" : ""}</td>
      <td style="text-align:center;">${user.aciertos}</td>
      <td style="text-align:center;">${user.exito}%</td>
      <td style="text-align:center;color:var(--gold-light);font-weight:700;">${user.puntos} PTS</td>
    `;
    tbody.appendChild(tr);
  });
}

// Renderizar tabla del Popup inicial (Top 5)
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
      <td style="text-align:center;">${user.aciertos}</td>
      <td style="text-align:center;color:var(--gold-light);font-weight:700;">${user.puntos} PTS</td>
    `;
    tbody.appendChild(tr);
  });
}

// Actualizar el pozo acumulado basado en cantidad de participantes
function updatePrizePool(rankingList) {
  const basePool = 300.00;
  const costPerUser = 20.00;
  const totalVal = basePool + (rankingList.length * costPerUser);

  const pozoValorEl = document.getElementById("pozo-valor");
  if (pozoValorEl) pozoValorEl.innerText = totalVal.toFixed(2);

  const pozo1lugarEl = document.getElementById("pozo-1lugar");
  if (pozo1lugarEl) pozo1lugarEl.innerText = "$ " + (totalVal * 0.70).toFixed(2);

  const pozo2lugarEl = document.getElementById("pozo-2lugar");
  if (pozo2lugarEl) pozo2lugarEl.innerText = "$ " + (totalVal * 0.20).toFixed(2);

  const pozo3lugarEl = document.getElementById("pozo-3lugar");
  if (pozo3lugarEl) pozo3lugarEl.innerText = "$ " + (totalVal * 0.10).toFixed(2);
}

// ==========================================
// RENDERIZADO DE VISTAS (HOY & GRUPOS)
// ==========================================

function renderPartidosHoy() {
  const container = document.getElementById('partidos-hoy-container');
  if (!container) return;
  container.innerHTML = '';
  
  // Mostrar partidos 3, 4, 9 (Canadá-Chile, Argentina-Croacia, Australia-Turquía)
  const todaysMatches = fixture.filter(m => m.id === 3 || m.id === 4 || m.id === 9);
  
  todaysMatches.forEach(match => {
    const card = document.createElement('div');
    card.className = 'partido-hoy-card';
    
    const isPlayed = match.golesLocal !== null && match.golesVisitante !== null;
    const markerHtml = isPlayed 
      ? `<span class="partido-marcador-real">${match.golesLocal} - ${match.golesVisitante}</span>`
      : `<span class="partido-vs-badge">VS</span>`;
      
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
      team.pj = 0; team.pg = 0; team.pe = 0; team.pp = 0;
      team.gf = 0; team.gc = 0; team.pts = 0;
    });
  }

  // Recalcular estadísticas del grupo basado en fixture
  fixture.forEach(match => {
    if (match.golesLocal !== null && match.golesVisitante !== null) {
      const gl = parseInt(match.golesLocal);
      const gv = parseInt(match.golesVisitante);
      const group = match.grupo;
      
      const teamL = GROUPS_DATA[group].find(t => t.name === match.local.name);
      const teamV = GROUPS_DATA[group].find(t => t.name === match.visitante.name);
      
      if (teamL && teamV) {
        teamL.pj += 1;
        teamV.pj += 1;
        teamL.gf += gl;
        teamL.gc += gv;
        teamV.gf += gv;
        teamV.gc += gl;
        
        if (gl > gv) {
          teamL.pg += 1;
          teamL.pts += 3;
          teamV.pp += 1;
        } else if (gl < gv) {
          teamV.pg += 1;
          teamV.pts += 3;
          teamL.pp += 1;
        } else {
          teamL.pe += 1;
          teamL.pts += 1;
          teamV.pe += 1;
          teamV.pts += 1;
        }
      }
    }
  });

  // Ordenar grupos por puntos y diferencia de goles
  for (let grp in GROUPS_DATA) {
    GROUPS_DATA[grp].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      const diffA = a.gf - a.gc;
      const diffB = b.gf - b.gc;
      if (diffB !== diffA) return diffB - diffA;
      return b.gf - a.gf;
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
            <th>GD</th>
            <th>PTS</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    GROUPS_DATA[grp].forEach(team => {
      const diff = team.gf - team.gc;
      const diffStr = diff > 0 ? `+${diff}` : diff;
      html += `
        <tr>
          <td>
            <img src="https://flagcdn.com/20x15/${team.code}.png" alt="${team.name}">
            <span>${team.name}</span>
          </td>
          <td>${team.pj}</td>
          <td>${diffStr}</td>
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
// FLUJO DE LOGIN (USUARIO / INVITADO)
// ==========================================

function comprobarSesion() {
  const sesion = localStorage.getItem("sesion_usuario");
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
      <p style="font-size: 0.95rem; color: var(--gray); margin-bottom: 1.5rem;">Ingresa tu nombre o alias para registrar tus marcadores y participar en la tabla de ranking.</p>
      <input type="text" id="login-username" class="login-input" placeholder="Nombre de Participante" maxlength="15">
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
  localStorage.setItem("sesion_usuario", JSON.stringify(currentUser));

  // Registrar en lista global de participantes si es nuevo
  if (!participants.includes(username)) {
    participants.push(username);
    localStorage.setItem("participants", JSON.stringify(participants));
  }

  showToast(`¡Bienvenido, ${username}!`);
  recalcularRankingYPuntos();
  renderPredicciones();
}

function loginInvitado() {
  currentUser = { name: "Invitado", isGuest: true };
  localStorage.setItem("sesion_usuario", JSON.stringify(currentUser));
  
  showToast("Has ingresado en Modo Invitado (Solo Lectura).");
  renderPredicciones();
}

function logoutUsuario() {
  localStorage.removeItem("sesion_usuario");
  currentUser = null;
  comprobarSesion();
  recalcularRankingYPuntos();
  showToast("Sesión cerrada.");
}

// ==========================================
// RENDERIZADO Y ENVÍO DE PRONÓSTICOS
// ==========================================

function renderPredicciones() {
  const container = document.getElementById("pronostico-content");
  if (!container) return;

  // Cargar predicciones guardadas del usuario actual
  const userPreds = JSON.parse(localStorage.getItem(`predictions_${currentUser.name}`)) || {};

  let html = "";

  // Cabecera con banner de estado de la sesión
  if (currentUser.isGuest) {
    html += `
      <div class="guest-notif-bar fade-up">
        <span>👀 Estás visualizando la polla como <strong>Invitado (Solo Lectura)</strong>.</span>
        <button class="btn-salir-guest" onclick="logoutUsuario()">Iniciar Sesión</button>
      </div>
    `;
  } else {
    html += `
      <div class="guest-notif-bar fade-up" style="background: rgba(46, 204, 113, 0.08); border-color: rgba(46, 204, 113, 0.2); color: var(--green);">
        <span>👋 ¡Hola, <strong>${currentUser.name}</strong>! Ingresa tus marcadores y guarda para sumar puntos.</span>
        <button class="btn-salir-guest" style="border-color: rgba(46, 204, 113, 0.3); color: var(--green);" onclick="logoutUsuario()">Cerrar Sesión</button>
      </div>
    `;
  }

  // Lista de partidos para predecir
  fixture.forEach(match => {
    const isSaved = userPreds[match.id] !== undefined;
    const gLocal = isSaved ? userPreds[match.id].local : "";
    const gVisitante = isSaved ? userPreds[match.id].visitante : "";
    const isDisabled = currentUser.isGuest ? "disabled" : "";

    html += `
      <div class="match-card fade-up">
        <div class="match-meta-row">
          <span>Grupo ${match.grupo}</span>
          <span>${match.fecha} - ${match.hora}</span>
          <span>${match.estadio}</span>
        </div>
        <div class="match-main-row">
          
          <div class="match-team team-local">
            <span class="match-team-name">${match.local.name}</span>
            <img src="https://flagcdn.com/32x24/${match.local.code}.png" alt="${match.local.name}">
          </div>

          <div class="match-prediction-inputs">
            <input type="number" min="0" max="15" 
                   class="score-input" 
                   data-match-id="${match.id}" 
                   data-team="local"
                   value="${gLocal}" 
                   placeholder="-"
                   ${isDisabled}>
            <span class="score-divider">-</span>
            <input type="number" min="0" max="15" 
                   class="score-input" 
                   data-match-id="${match.id}" 
                   data-team="visitante"
                   value="${gVisitante}" 
                   placeholder="-"
                   ${isDisabled}>
          </div>

          <div class="match-team team-visitante">
            <img src="https://flagcdn.com/32x24/${match.visitante.code}.png" alt="${match.visitante.name}">
            <span class="match-team-name">${match.visitante.name}</span>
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

function guardarPredicciones() {
  if (currentUser.isGuest) return;

  const inputs = document.querySelectorAll("#pronostico-content .score-input");
  const userPreds = {};
  let allFilled = true;

  // Agrupar inputs
  inputs.forEach(input => {
    const matchId = input.getAttribute("data-match-id");
    const team = input.getAttribute("data-team");
    const value = input.value.trim();

    if (value === "") {
      allFilled = false;
    }

    if (!userPreds[matchId]) {
      userPreds[matchId] = { local: null, visitante: null };
    }

    userPreds[matchId][team] = value !== "" ? parseInt(value) : "";
  });

  if (!allFilled) {
    showToast("Por favor, ingresa los goles para todos los partidos.");
    return;
  }

  // Guardar en almacenamiento
  localStorage.setItem(`predictions_${currentUser.name}`, JSON.stringify(userPreds));

  // Actualizar Firebase si está activo
  if (isFirebaseActive) {
    db.ref(`predictions/${currentUser.name}`).set(userPreds);
    db.ref(`participants`).set(participants);
  }

  // Recalcular y mostrar
  recalcularRankingYPuntos();

  // Abrir Modal de Éxito
  const modalNombre = document.getElementById("modal-nombre");
  if (modalNombre) modalNombre.innerText = currentUser.name;

  const modal = document.getElementById("success-modal");
  if (modal) modal.style.display = "flex";
}

// ==========================================
// MÓDULO ADMINISTRADOR
// ==========================================

// Iniciar sesión admin
const btnAdmin = document.getElementById("btn-admin");
if (btnAdmin) {
  btnAdmin.addEventListener("click", () => {
    const pass = prompt("Ingrese la contraseña de Administrador:");
    if (pass === "admin2026") {
      openAdminModal();
    } else if (pass !== null) {
      showToast("Contraseña incorrecta.");
    }
  });
}

function openAdminModal() {
  const modal = document.getElementById("admin-modal");
  if (!modal) return;

  renderAdminMatchesTable();
  modal.style.display = "flex";
}

function closeAdminModal() {
  const modal = document.getElementById("admin-modal");
  if (modal) modal.style.display = "none";
}

function renderAdminMatchesTable() {
  const tbody = document.getElementById("admin-matches-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  fixture.forEach(match => {
    const gl = match.golesLocal !== null ? match.golesLocal : "";
    const gv = match.golesVisitante !== null ? match.golesVisitante : "";
    const isPlayed = match.golesLocal !== null && match.golesVisitante !== null;
    const statusText = isPlayed ? "🟢 Jugado" : "🟡 Pendiente";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div style="display:flex; align-items:center; gap:0.5rem; font-family:'Barlow Condensed',sans-serif; font-size:1.05rem;">
          <img src="https://flagcdn.com/24x18/${match.local.code}.png" style="border-radius:2px;">
          <span>${match.local.name}</span>
          <span style="color:var(--gold); font-weight:700;">vs</span>
          <span>${match.visitante.name}</span>
          <img src="https://flagcdn.com/24x18/${match.visitante.code}.png" style="border-radius:2px;">
        </div>
        <div style="font-size:0.75rem; color:var(--gray); margin-top:0.2rem;">${match.fecha} - ${match.estadio}</div>
      </td>
      <td style="text-align:center; font-family:'Barlow Condensed',sans-serif; font-size:1.1rem; font-weight:600;">Grupo ${match.grupo}</td>
      <td style="text-align:center;">
        <div style="display:inline-flex; align-items:center; gap:0.3rem;">
          <input type="number" min="0" max="15" 
                 class="score-input admin-score-input" 
                 style="width:38px; height:32px; font-size:1.1rem; border-radius:4px;"
                 data-match-id="${match.id}" 
                 data-team="local"
                 value="${gl}" 
                 placeholder="-">
          <span style="color:var(--gold);font-weight:bold;">-</span>
          <input type="number" min="0" max="15" 
                 class="score-input admin-score-input" 
                 style="width:38px; height:32px; font-size:1.1rem; border-radius:4px;"
                 data-match-id="${match.id}" 
                 data-team="visitante"
                 value="${gv}" 
                 placeholder="-">
        </div>
      </td>
      <td style="text-align:center; font-size:0.8rem; font-weight:600;">${statusText}</td>
    `;
    tbody.appendChild(tr);
  });
}

function guardarResultadosAdmin() {
  const inputs = document.querySelectorAll(".admin-score-input");
  const tempFixtureData = {};

  inputs.forEach(input => {
    const matchId = input.getAttribute("data-match-id");
    const team = input.getAttribute("data-team");
    const value = input.value.trim();

    if (!tempFixtureData[matchId]) {
      tempFixtureData[matchId] = { local: null, visitante: null };
    }

    tempFixtureData[matchId][team] = value !== "" ? parseInt(value) : null;
  });

  // Guardar en la estructura global del fixture
  fixture.forEach(match => {
    const data = tempFixtureData[match.id];
    if (data) {
      // Si ambos inputs están rellenados
      if (data.local !== null && data.visitante !== null) {
        match.golesLocal = data.local;
        match.golesVisitante = data.visitante;
      } else {
        match.golesLocal = null;
        match.golesVisitante = null;
      }
    }
  });

  // Guardar fixture actualizado en almacenamiento local
  localStorage.setItem("fixture", JSON.stringify(fixture));

  // Sincronizar con Firebase si está configurado
  if (isFirebaseActive) {
    db.ref("fixture").set(fixture);
  }

  // Recalcular el ranking y actualizar vistas
  recalcularRankingYPuntos();
  renderPartidosHoy();
  renderGroups();
  
  // Si el usuario actual está logueado, actualizar su listado de predicciones
  if (currentUser) {
    renderPredicciones();
  }

  closeAdminModal();
  showToast("Resultados oficiales actualizados y ranking recalculado.");
}

// ==========================================
// UTILIDADES (TOASTS, MODALS, COUNTDOWN)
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

// Comprobante de Predicciones del usuario actual
function descargarComprobante() {
  if (!currentUser || currentUser.isGuest) {
    showToast("No puedes descargar comprobante en Modo Invitado.");
    return;
  }

  const userPreds = JSON.parse(localStorage.getItem(`predictions_${currentUser.name}`)) || {};
  
  let txt = `==================================================\n`;
  txt += `           COMPROBANTE DE PRONÓSTICOS\n`;
  txt += `             POLLA MUNDIALISTA 2026\n`;
  txt += `==================================================\n`;
  txt += `Participante: ${currentUser.name}\n`;
  txt += `Fecha de Registro: ${new Date().toLocaleString()}\n`;
  txt += `Administrador: Colona\n`;
  txt += `--------------------------------------------------\n`;
  txt += `Tus predicciones:\n\n`;

  fixture.forEach(match => {
    const pred = userPreds[match.id];
    const scoreL = pred && pred.local !== "" ? pred.local : "-";
    const scoreV = pred && pred.visitante !== "" ? pred.visitante : "-";
    txt += `[Grupo ${match.grupo}] ${match.local.name} ${scoreL} - ${scoreV} ${match.visitante.name}\n`;
  });

  txt += `==================================================\n`;
  txt += `Guarda este documento como respaldo oficial de tu\n`;
  txt += `participación.\n`;
  txt += `==================================================\n`;

  const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Polla2026_${currentUser.name}.txt`;
  a.click();
}

// Cuenta regresiva hasta el cierre de pronósticos (Fase de grupos)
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

// Banner de Notificación
function cerrarNotif() {
  const banner = document.getElementById("notif-banner");
  if (banner) banner.style.display = "none";
  document.body.classList.remove("has-notif");
}

// Mostrar el Top 5 inicial de bienvenida para enganchar
function abrirTop5Bienvenida() {
  const popup = document.getElementById("ranking-popup");
  if (!popup) return;

  // Solo mostrar el modal de bienvenida una vez por carga de página
  setTimeout(() => {
    popup.classList.add("active");
  }, 1200);
}
