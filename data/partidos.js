// Datos iniciales de Grupos y Fixture del Mundial 2026
const GROUPS_DATA = {
  "A": [
    { name: "México", code: "mx", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Italia", code: "it", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Camerún", code: "cm", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Nueva Zelanda", code: "nz", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "B": [
    { name: "Estados Unidos", code: "us", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Colombia", code: "co", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Ucrania", code: "ua", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Argelia", code: "dz", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "C": [
    { name: "Canadá", code: "ca", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Marruecos", code: "ma", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Bélgica", code: "be", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Chile", code: "cl", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "D": [
    { name: "Argentina", code: "ar", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Croacia", code: "hr", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Nigeria", code: "ng", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Jamaica", code: "jm", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "E": [
    { name: "Brasil", code: "br", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Suiza", code: "ch", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Corea del Sur", code: "kr", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Ghana", code: "gh", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "F": [
    { name: "Francia", code: "fr", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Polonia", code: "pl", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Egipto", code: "eg", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Perú", code: "pe", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "G": [
    { name: "España", code: "es", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Alemania", code: "de", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Japón", code: "jp", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Costa de Marfil", code: "ci", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "H": [
    { name: "Inglaterra", code: "gb", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Uruguay", code: "uy", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Senegal", code: "sn", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Irán", code: "ir", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "I": [
    { name: "Portugal", code: "pt", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Australia", code: "au", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Turquía", code: "tr", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Ecuador", code: "ec", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "J": [
    { name: "Países Bajos", code: "nl", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Suecia", code: "se", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Túnez", code: "tn", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Arabia Saudita", code: "sa", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "K": [
    { name: "Dinamarca", code: "dk", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Serbia", code: "rs", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Costa Rica", code: "cr", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Irak", code: "iq", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ],
  "L": [
    { name: "Austria", code: "at", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "República Checa", code: "cz", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Sudáfrica", code: "za", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 },
    { name: "Honduras", code: "hn", pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }
  ]
};

const PARTIDOS_DATA = [
  {
    id: 1,
    grupo: "A",
    local: { name: "México", code: "mx" },
    visitante: { name: "Italia", code: "it" },
    fecha: "11 de Junio, 2026",
    hora: "17:00",
    estadio: "Estadio Azteca, CDMX",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 2,
    grupo: "B",
    local: { name: "Estados Unidos", code: "us" },
    visitante: { name: "Colombia", code: "co" },
    fecha: "12 de Junio, 2026",
    hora: "19:00",
    estadio: "SoFi Stadium, Los Ángeles",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 3,
    grupo: "C",
    local: { name: "Canadá", code: "ca" },
    visitante: { name: "Chile", code: "cl" },
    fecha: "13 de Junio, 2026",
    hora: "18:00",
    estadio: "BC Place, Vancouver",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 4,
    grupo: "D",
    local: { name: "Argentina", code: "ar" },
    visitante: { name: "Croacia", code: "hr" },
    fecha: "14 de Junio, 2026",
    hora: "15:00",
    estadio: "MetLife Stadium, NY/NJ",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 5,
    grupo: "E",
    local: { name: "Brasil", code: "br" },
    visitante: { name: "Suiza", code: "ch" },
    fecha: "15 de Junio, 2026",
    hora: "20:00",
    estadio: "Hard Rock Stadium, Miami",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 6,
    grupo: "F",
    local: { name: "Francia", code: "fr" },
    visitante: { name: "Polonia", code: "pl" },
    fecha: "16 de Junio, 2026",
    hora: "16:00",
    estadio: "Mercedes-Benz Stadium, Atlanta",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 7,
    grupo: "G",
    local: { name: "España", code: "es" },
    visitante: { name: "Alemania", code: "de" },
    fecha: "17 de Junio, 2026",
    hora: "17:00",
    estadio: "AT&T Stadium, Dallas",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 8,
    grupo: "H",
    local: { name: "Inglaterra", code: "gb" },
    visitante: { name: "Uruguay", code: "uy" },
    fecha: "18 de Junio, 2026",
    hora: "19:00",
    estadio: "Arrowhead Stadium, Kansas City",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 9,
    grupo: "I",
    local: { name: "Australia", code: "au" },
    visitante: { name: "Turquía", code: "tr" },
    fecha: "19 de Junio, 2026",
    hora: "09:00",
    estadio: "Gillette Stadium, Boston",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 10,
    grupo: "J",
    local: { name: "Países Bajos", code: "nl" },
    visitante: { name: "Túnez", code: "tn" },
    fecha: "20 de Junio, 2026",
    hora: "14:00",
    estadio: "NRG Stadium, Houston",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 11,
    grupo: "K",
    local: { name: "Dinamarca", code: "dk" },
    visitante: { name: "Serbia", code: "rs" },
    fecha: "21 de Junio, 2026",
    hora: "16:00",
    estadio: "Lincoln Financial Field, Filadelfia",
    golesLocal: null,
    golesVisitante: null
  },
  {
    id: 12,
    grupo: "L",
    local: { name: "Austria", code: "at" },
    visitante: { name: "Honduras", code: "hn" },
    fecha: "22 de Junio, 2026",
    hora: "18:00",
    estadio: "Lumen Field, Seattle",
    golesLocal: null,
    golesVisitante: null
  }
];
