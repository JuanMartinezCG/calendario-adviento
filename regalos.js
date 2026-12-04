/* =========================================================
   ✏️  AQUÍ EDITAS TODO. No hace falta tocar otros archivos.
   ========================================================= */

window.CONFIG = {
  anio: 2026,               // año del calendario (diciembre de este año)
  para: "Naimara Mi amor",          // cómo la llamas (aparece arriba y en los tickets)
  de: "Juan camilo tu marido",           // quién lo regala
  // true = puedes probar con ?fecha=2026-12-10 y borrar progreso con ?reset
  // ⚠️ Ponlo en false antes de enviarle el enlace.
  modoPrueba: true,
};

/*  PERSONAJES: cada uno "entrega" regalos y tiene su propio tema visual.
    nombre      → como aparece en el ticket
    imagen      → foto del personaje en img/ (si no existe, se usa el emoji)
    fondo       → (opcional) imagen de fondo para su ticket, ej. "img/fondos/xiao.jpg"
    emoji       → respaldo si no hay imagen
    frase       → lo que "dice" al entregar el regalo
    TEMA:
    c1, c2      → color principal y color oscuro (puerta, fondo, etiqueta)
    acento      → bordes, marcos y botones
    papel/tinta → fondo y texto del ticket
    titulo      → color del título del regalo
    fuente      → tipografía del título (de Google Fonts, ya cargadas en index.html)
    particulas  → emojis que caen al abrir y decoran la imagen descargada
    marco       → diseño del ticket: elegante, sombras, veloz, burbujas, tecno, terror,
                  bosque, comic, flores, talisman o pirata
    audio       → (opcional) su grabación en audio/, ej. "audio/megatron.mp3".
                  Suena al abrir su regalo. Sin audio, el personaje no dice nada.
                  ⚠️ Escribe el nombre EXACTO del archivo (mayúsculas incluidas):
                  en GitHub Pages "Bonnie.mp3" y "bonnie.mp3" son distintos.
*/
window.PERSONAJES = {
  sebastian: {
    nombre: "Sebastián Michaelis", corto: "Sebastián", imagen: "img/sebastian.jpg", emoji: "🕴️",
    audio: "audio/sebastian michaelis.mp3",
    frase: "Por supuesto, señorita Nay. Su deseo es una orden. Después de todo ¿qué clase de mayordomo sería?",
    c1: "#7a1424", c2: "#0d0a10", acento: "#c9a54a", papel: "#17121b", tinta: "#efe4cc", titulo: "#c9a54a",
    fuente: "Cinzel Decorative", particulas: ["🌹", "🕯️", "🗝️", "🍵"],
    marco: "elegante",
  },
  evelynn: {
    nombre: "Evelynn", imagen: "img/evelynn.jpg", emoji: "💋",
    audio: "audio/evelynn.mp3",
    frase: "Ven aquí, Nay... tengo algo que hará que te olvides de todo lo demás",
    c1: "#a3269b", c2: "#160a24", acento: "#ff6fd8", papel: "#1f1030", tinta: "#f6e8ff", titulo: "#ff6fd8",
    fuente: "Marcellus", particulas: ["💋", "🖤", "✨", "💜"],
    marco: "sombras",
  },
  Shadow: {
    nombre: "Shadow", imagen: "img/Shadows.jpg", emoji: "🦔",
    audio: "audio/Shadows.mp3",
    frase: "Hmph... Nay, no confundas esto con un acto de bondad. Simplemente toma tu regalo",
    c1: "#c8102e", c2: "#0a0a0c", acento: "#ffc928", papel: "#141417", tinta: "#f1f1f1", titulo: "#ff3b3b",
    fuente: "Russo One", particulas: ["💎", "⚡", "🔥", "💍"],
    marco: "veloz",
  },
  megatron: {
    nombre: "Megatron", imagen: "img/megatron.jpg", emoji: "🤖",
    audio: "audio/megatron.mp3",
    frase: "¡Insignificante humana! Disfruta de tu regalo, basura. Los Decepticons no necesitamos escoria humana como tú, Na",
    c1: "#6b4fa0", c2: "#14171c", acento: "#b9c2cc", papel: "#22272e", tinta: "#e3e8ee", titulo: "#c7a8ff",
    fuente: "Orbitron", particulas: ["⚙️", "🔩", "💥", "⚡"],
    marco: "tecno",
  },
  loki: {
    nombre: "Loki", imagen: "img/loki.jpg", emoji: "🐍",
    audio: "audio/loki.mp3",
    frase: "Oh, Nay, ¿esperabas algo menos extraordinario de mí? Agradece que hoy estoy de buen humor",
    c1: "#1f7a3e", c2: "#071a0f", acento: "#d4af37", papel: "#0f2417", tinta: "#eaf3e0", titulo: "#d4af37",
    fuente: "Cinzel", particulas: ["🐍", "✨", "🗡️", "💚"],
    marco: "elegante",
  },
  bonnie: {
    nombre: "Withered Bonnie", imagen: "img/bonnie.jpg", emoji: "🐰",
    audio: "audio/Bonnie.mp3",
    frase: "Me faltan algunas piezas, pero el regalo está completo.",
    c1: "#3a4fa8", c2: "#07070d", acento: "#d62828", papel: "#12131c", tinta: "#d8dbe8", titulo: "#8fa2ff",
    fuente: "Creepster", particulas: ["🎸", "⚡", "🔧", "🔦"],
    marco: "terror",
  },
  bambi: {
    nombre: "Papá de Bambi", imagen: "img/bambi.jpg", emoji: "🦌",
    audio: "audio/bambi.mp3",
    frase: "Ven conmigo. Hoy hay algo especial para ti.",
    c1: "#8a5a2b", c2: "#1f2e17", acento: "#d98f3d", papel: "#fbf3e4", tinta: "#3d2a17", titulo: "#6b3f17",
    fuente: "Lora", particulas: ["🍂", "🌲", "🦋", "🍃"],
    marco: "bosque",
  },
  starfire: {
    nombre: "Starfire", imagen: "img/starfire.jpg", emoji: "⭐",
    audio: "audio/Starfire.mp3",
    frase: "¡Glorioso! ¡Un regalo para la persona más maravillosa!",
    c1: "#ff7a1a", c2: "#4b1a6b", acento: "#3ddc84", papel: "#fff4e8", tinta: "#3b1650", titulo: "#e0590c",
    fuente: "Bangers", particulas: ["⭐", "💚", "💥", "🌟"],
    marco: "comic",
  },
  bayonetta: {
    nombre: "Bayonetta", imagen: "img/bayonetta.jpg", emoji: "🦋",
    audio: "audio/bayonetta.mp3",
    frase: "Muévete, cariño. Una chica como tú merece un capricho a la altura»",
    c1: "#b0122b", c2: "#050505", acento: "#d4af37", papel: "#111111", tinta: "#f2e6d0", titulo: "#d4af37",
    fuente: "Abril Fatface", particulas: ["🦋", "🌙", "💄", "🍭"],
    marco: "elegante",
  },
  rosemon: {
    nombre: "Rosemon", imagen: "img/rosemon.jpg", emoji: "🌹",
    frase: "Una rosa y un regalo, para alguien igual de hermosa.",
    c1: "#d6336c", c2: "#5c0f2e", acento: "#f4c95d", papel: "#fff0f4", tinta: "#5c0f2e", titulo: "#c2185b",
    fuente: "Great Vibes", particulas: ["🌹", "🌸", "💗", "🥀"],
    marco: "flores",
  },
  xiao: {
    nombre: "Xiao", imagen: "img/xiao.jpg", emoji: "🍃",
    audio: "audio/xiao.mp3",
    frase: "Nay... toma esto. No es gran cosa. Simplemente pensé que lo necesitarías",
    c1: "#1d8a7e", c2: "#081c1f", acento: "#7fe0c8", papel: "#0f2a2c", tinta: "#e2f5ef", titulo: "#7fe0c8",
    fuente: "Ma Shan Zheng", particulas: ["🍃", "🌀", "🪷", "🍡"],
    marco: "talisman",
  },
  beidou: {
    nombre: "Beidou", imagen: "img/Beidou.jpg", emoji: "⚓",
    frase: "¡Nay! Hoy no hay tormentas que enfrentar. ¡Solo disfruta de tu recompensa!.",
    c1: "#a3171f", c2: "#0b1a33", acento: "#e0b54a", papel: "#f6ecd8", tinta: "#1d2a44", titulo: "#a3171f",
    fuente: "Pirata One", particulas: ["⚓", "🌊", "⚔️", "🍶"],
    marco: "pirata",
  },
};

/*  Cada regalo:
    dia          → número del día (1 a 24, o 25 si quieres)
    personaje    → quién lo entrega (una clave de PERSONAJES de arriba)
    tipo         → "ticket"  (vale por algo: cine, cena…)
                   "cupon"   (cupón personal entre ustedes)
    emoji        → el dibujito del regalo
    titulo       → texto grande
    descripcion  → texto explicativo
    campo        → (opcional) pregunta que ella responde antes de descargar,
                   ej. "¿Qué película eliges?"  → sale en la imagen descargada
    condiciones  → (opcional) letra pequeña
    audio        → (opcional) grabación solo para este regalo, ej. "audio/dia-24.mp3"
                   (si no lo pones, suena el audio del personaje)
*/
window.REGALOS = [
  { dia: 1,  personaje: "sebastian", tipo: "ticket", emoji: "🍝", titulo: "Cena en tu lugar favorito",
    descripcion: "Una cena para los dos donde tú digas. Invito yo.",
    campo: "¿A dónde vamos?" },

  { dia: 2,  personaje: "loki", tipo: "ticket", emoji: "🎬", titulo: "Una película de tu elección",
    descripcion: "Entrada para ver la película que tú quieras, con palomitas incluidas. Sin quejas de mi parte. (puede ser peliculas de cine o en casa)",
    campo: "¿Qué película eliges?"},

  { dia: 3,  personaje: "Shadow", tipo: "cupon",  emoji: "😤", titulo: "Ganas una discusión",
    descripcion: "Úsalo en cualquier discusión y automáticamente tienes la razón.",
    condiciones: "Solo una vez. Úsalo con sabiduría." },

  { dia: 4,  personaje: "starfire", tipo: "cupon",  emoji: "🍦", titulo: "Dia de Helado",
    descripcion: "Ir por un helado Crack con todo lo que pidas",
    condiciones: "Canjeable en cualquier momento y lugar." },

  { dia: 5,  personaje: "evelynn", tipo: "cupon",  emoji: "💆‍♀️", titulo: "Masaje de 20 minutos",
    descripcion: "Espalda, pies o cabeza: tú eliges la zona y yo pongo las manos.",
    campo: "¿Qué zona?" },

  { dia: 6,  personaje: "megatron", tipo: "cupon",  emoji: "⛓️", titulo: "Seriviente personal",
    descripcion: "Un día de hacerte caso en todo",
    condiciones: "Dentro de lo razonable" },

  { dia: 7,  personaje: "rosemon", tipo: "ticket", emoji: "🍨", titulo: "Un postre a tu antojo",
    descripcion: "Helado, pastel, crepas… lo que se te antoje, cuando se te antoje.",
    campo: "¿Qué se te antoja?" },

  { dia: 8,  personaje: "bayonetta", tipo: "cupon",  emoji: "🎶", titulo: "Primera Cita",
    descripcion: "Vale por una cita recreando nuestra primera cita" },

  { dia: 9,  personaje: "bambi", tipo: "ticket", emoji: "✨", titulo: "Nueva idea",
    descripcion: "Una experiencia nueva juntos. hacer o ir a algo nuevo" },

  { dia: 10, personaje: "bonnie", tipo: "cupon",  emoji: "🍬", titulo: "La menta y el bombombum",
    descripcion: "te ganaste una menta y un bombombum ¡felicidades!"},

  { dia: 11, personaje: "xiao", tipo: "cupon",  emoji: "💌", titulo: "Una carta a mano",
    descripcion: "Te escribo una carta de mi puño y letra. Con todo lo que a veces no digo." },

  { dia: 12, personaje: "beidou", tipo: "ticket", emoji: "☕", titulo: "Café y merienda",
    descripcion: "Una tarde de café, pan dulce y plática en el lugar que elijas." },

  { dia: 13, personaje: "Shadow", tipo: "cupon",  emoji: "🃏", titulo: "comodín golden",
    descripcion: "Un comodín que te da la posibilidad pedir o cambiar lo que quieras.",
    condiciones: "Solo una vez. Úsalo con sabiduría." },

  { dia: 14, personaje: "starfire", tipo: "ticket", emoji: "🍽️", titulo: "Libre de platos",
    descripcion: "Valido para no hacer deberes ni mover un dedo. yo me encargo de todo (incluye gaseosa)",},
    
    { dia: 15, personaje: "loki", tipo: "cupon",  emoji: "✅", titulo: "Un \"sí\" garantizado",
    descripcion: "Pídeme algo y la respuesta será sí. (Condiciones incluidas)",
    campo: "¿Qué me pides?",
    condiciones: "Dentro de lo razonable" },
  
  { dia: 16, personaje: "evelynn", tipo: "ticket", emoji: "😏", titulo: "Motel Pago",
    descripcion: "Pago el Motel para tener un encuentro interesante." },

  { dia: 17, personaje: "bayonetta", tipo: "cupon",  emoji: "🎁", titulo: "Cita sorpresa",
    descripcion: "Yo lo planeo todo. Tú solo te arreglas y te dejas llevar." },

  { dia: 18, personaje: "sebastian", tipo: "cupon",  emoji: "👨‍🍳", titulo: "Te cocino tu plato favorito",
    descripcion: "Me pongo el delantal y cocino lo que tú quieras.",
    campo: "¿Qué plato quieres?" },

  { dia: 19, personaje: "rosemon", tipo: "ticket", emoji: "🎨", titulo: "Actividad juntos",
    descripcion: "Una tarde haciendo lo que me pida tu elige que hacer.",
    campo: "¿Qué hacemos?" },

  { dia: 20, personaje: "bonnie", tipo: "cupon",  emoji: "🎲", titulo: "Noche de juegos",
    descripcion: "Juegos de mesa, snacks y cero dejarte ganar (bueno… tal vez un poco)." },

  { dia: 21, personaje: "megatron", tipo: "cupon",  emoji: "🃏", titulo: "Comodín anti-planes",
    descripcion: "Cancela un plan sin culpa y nos quedamos en casa en pijama.",
    condiciones: "Solo una vez. Úsalo con sabiduría." },

  { dia: 22, personaje: "beidou", tipo: "ticket", emoji: "👗", titulo: "Telar",
    descripcion: "Comprarte tela la que quieras. (solo no te pases)",
    campo: "¿cual te gustaria? (coloca precio)" },

  { dia: 23, personaje: "xiao", tipo: "cupon",  emoji: "🍬", titulo: "Dulceria",
    descripcion: "Rellenar tu escondite con dulces, golocionas, papitas y otras cosas" },

  { dia: 24, personaje: "bambi", tipo: "ticket", emoji: "🎄", titulo: "Nochebuena contigo",
    descripcion: "El último regalo es el más importante: pasar esta noche juntos. Te amo. ❤️",
    condiciones: "Válido para siempre.",
    // Conversación: el audio suena y se ilumina quien habla.
    // "desde" = segundo del audio en que empieza a hablar ese personaje.
    audio: "audio/dia-24.mp3",
    conversacion: [
      { personaje: "loki",      desde: 0.0,  texto: "¡Oh, Nay! Tengo algo especial para ti." },
      { personaje: "sebastian", desde: 4.3,  texto: "Señor Loki, le pido que respete su turno. Señorita Nay, ¡feliz Navidad! Siempre a su orden." },
      { personaje: "Shadow",    desde: 11.5, texto: "¡Basta! ¿Tanto ruido para tan poco? Nay, disfruta tus regalos. Te lo has ganado." },
      { personaje: "loki",      desde: 18.0, texto: "Vaya... ¿Shadow siendo amable? ¡Qué sorpresa!", nota: "con sarcasmo" },
      { personaje: "Shadow",    desde: 21.3, texto: "¡Loki! Repite eso y te arrepentirás." },
      { personaje: "bambi",     desde: 25.1, texto: "Ja, ja. Tranquilos, muchachos. Nay, ¡que sea una Navidad inolvidable!", nota: "riendo" },
    ],
  },
];
