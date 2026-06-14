// Base de datos de Grupos y Fixture del Mundial 2026
const GROUPS_DATA = {
  "A": [
    { name: "México", code: "mx", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Sudáfrica", code: "za", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Corea del Sur", code: "kr", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Chequia", code: "cz", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "B": [
    { name: "Canadá", code: "ca", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Bosnia", code: "ba", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Qatar", code: "qa", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Suiza", code: "ch", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "C": [
    { name: "Brasil", code: "br", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Marruecos", code: "ma", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Haití", code: "ht", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Escocia", code: "gb-sct", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "D": [
    { name: "USA", code: "us", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Paraguay", code: "py", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Australia", code: "au", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Turquía", code: "tr", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "E": [
    { name: "Alemania", code: "de", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Curazao", code: "cw", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Costa de Marfil", code: "ci", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Ecuador", code: "ec", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "F": [
    { name: "Países Bajos", code: "nl", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Japón", code: "jp", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Suecia", code: "se", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Túnez", code: "tn", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "G": [
    { name: "Bélgica", code: "be", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Egipto", code: "eg", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Irán", code: "ir", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Nueva Zelanda", code: "nz", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "H": [
    { name: "España", code: "es", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Cabo Verde", code: "cv", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Arabia Saudita", code: "sa", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Uruguay", code: "uy", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "I": [
    { name: "Francia", code: "fr", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Senegal", code: "sn", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Irak", code: "iq", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Noruega", code: "no", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "J": [
    { name: "Argentina", code: "ar", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Argelia", code: "dz", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Austria", code: "at", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Jordania", code: "jo", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "K": [
    { name: "Portugal", code: "pt", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "RD Congo", code: "cd", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Uzbekistán", code: "uz", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Colombia", code: "co", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ],
  "L": [
    { name: "Inglaterra", code: "gb", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Croacia", code: "hr", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Ghana", code: "gh", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
    { name: "Panamá", code: "pa", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  ]
};

// Programar los 72 partidos de la Fase de Grupos
const PARTIDOS_DATA = [];

const ESTADIOS = [
  "Estadio Azteca, CDMX",
  "SoFi Stadium, Los Ángeles",
  "BC Place, Vancouver",
  "MetLife Stadium, NY/NJ",
  "Hard Rock Stadium, Miami",
  "AT&T Stadium, Dallas",
  "Arrowhead Stadium, Kansas City",
  "Gillette Stadium, Boston",
  "NRG Stadium, Houston",
  "Lincoln Financial Field, Filadelfia",
  "Lumen Field, Seattle",
  "Mercedes-Benz Stadium, Atlanta"
];

// Generar cruces round-robin para cada grupo
// Cruces obligatorios: 1vs2, 3vs4, 1vs3, 2vs4, 1vs4, 2vs3
const PAIRINGS_TEMPLATE = [
  { p1: 0, p2: 1, round: 1, hour: "15:00" }, // 1vs2
  { p1: 2, p2: 3, round: 1, hour: "18:00" }, // 3vs4
  { p1: 0, p2: 2, round: 2, hour: "16:00" }, // 1vs3
  { p1: 1, p2: 3, round: 2, hour: "19:00" }, // 2vs4
  { p1: 0, p2: 3, round: 3, hour: "17:00" }, // 1vs4
  { p1: 1, p2: 2, round: 3, hour: "20:00" }  // 2vs3
];

let globalMatchId = 1;
const groupKeys = Object.keys(GROUPS_DATA).sort();

groupKeys.forEach((groupKey, gIdx) => {
  const teams = GROUPS_DATA[groupKey];
  
  // Establecer fechas basadas en la ronda y el índice del grupo
  // Las rondas se distribuyen a lo largo de los días de fase de grupos
  // Ronda 1: Junio 11 - 14
  // Ronda 2: Junio 15 - 18
  // Ronda 3: Junio 19 - 22
  const dateOffset = Math.floor(gIdx / 4); // 0 para A-D, 1 para E-H, 2 para I-L
  
  const dates = {
    1: `${11 + dateOffset} de Junio, 2026`,
    2: `${15 + dateOffset} de Junio, 2026`,
    3: `${19 + dateOffset} de Junio, 2026`
  };

  PAIRINGS_TEMPLATE.forEach((p, pIdx) => {
    const tLocal = teams[p.p1];
    const tVisitante = teams[p.p2];
    
    // Rotar estadios sistemáticamente
    const estadioIndex = (gIdx * 6 + pIdx) % ESTADIOS.length;
    const estadio = ESTADIOS[estadioIndex];

    PARTIDOS_DATA.push({
      id: globalMatchId++,
      grupo: groupKey,
      local: { name: tLocal.name, code: tLocal.code },
      visitante: { name: tVisitante.name, code: tVisitante.code },
      fecha: dates[p.round],
      hora: p.hour,
      estadio: estadio,
      resultadoReal: null // Valores válidos: 'L' (Local), 'E' (Empate), 'V' (Visitante), null (Pendiente)
    });
  });
});
