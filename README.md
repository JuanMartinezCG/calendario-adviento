# 🎄 Calendario de Adviento

## Archivos
| Archivo | Para qué |
|---|---|
| `regalos.js` | **El único que necesitas editar**: nombres, año, personajes y los 24 regalos |
| `img/` | Las fotos de los personajes (nombres en `img/LEEME.txt`) |
| `audio/` | Las voces de los personajes (`.mp3`) |
| `index.html`, `styles.css`, `app.js` | El calendario (no hace falta tocarlos) |

## Cómo editar los regalos
Abre `regalos.js` y cambia cada entrada:
- `tipo`: `"ticket"` (vale por algo: cine, cena…) o `"cupon"` (cupón personal)
- `emoji`, `titulo`, `descripcion`
- `campo` (opcional): una pregunta que ella responde, ej. `"¿Qué película eliges?"`. Su respuesta sale en la imagen descargada.
- `condiciones` (opcional): letra pequeña.

## Personajes y temas
Hay 12 personajes y cada uno entrega 2 regalos (cada día tiene un personaje).
Se definen en `PERSONAJES` dentro de `regalos.js`. Cada uno tiene su **tema**:
colores, tipografía del título, emojis que caen al abrir y una frase.
El tema se aplica a su puerta, a la ventana del regalo y a la imagen descargada.
Para cambiar quién entrega un regalo, cambia su campo `personaje` (ej. `personaje: "megatron"`).

**Imágenes:**
- Foto del personaje: una imagen cuadrada en `img/` con el nombre que indica `img/LEEME.txt`
  (`sebastian.jpg`, `evelynn.jpg`…). Si falta alguna, se usa el emoji.
- Fondo del ticket (opcional): añade `fondo: "img/fondos/xiao.jpg"` al personaje
  y se verá suave detrás de su ticket.

## Diseño del ticket (`marco`)
Cada personaje tiene un `marco` que cambia el diseño de su ventana y de la imagen descargada:

| Marco | Estilo | Personajes |
|---|---|---|
| `elegante` | Doble filete dorado y sello de lacre | Sebastián, Loki, Bayonetta |
| `sombras` | Brillo neón y viñeta | Evelynn |
| `veloz` | Líneas de velocidad, anillos dorados y Chaos Emerald | Shadow |
| `tecno` | Esquinas cortadas, rejilla, tornillos y franja de peligro | Megatron |
| `terror` | Cámara de seguridad (CAM 2B ● REC), estática e interferencia | Withered Bonnie |
| `bosque` | Marco de madera con hojas | Papá de Bambi |
| `comic` | Trama de puntos, borde negro y "¡WOW!" | Starfire |
| `flores` | Rosas en las esquinas | Rosemon |
| `talisman` | Franjas laterales y sello rojo 仙 | Xiao |
| `pirata` | Pergamino, cuerda y brújula | Beidou |

## Voz 🔊 (tus audios)
Cuando ella abre una puerta por primera vez, suena el audio de ese personaje.
**Si un personaje no tiene audio, no dice nada.**
- Los audios van en `audio/` y se conectan en `regalos.js` con `audio: "audio/megatron.mp3"`
  (en el personaje, o en un regalo concreto si quieres un audio distinto ese día).
- ⚠️ Escribe el nombre **exacto**, con mayúsculas y espacios: en GitHub Pages `Bonnie.mp3` ≠ `bonnie.mp3`.
- En la ventana del regalo aparece **🔊 Escuchar a …** para repetirlo (solo si tiene audio).
- Arriba a la derecha, 🔊/🔇 activa o desactiva el sonido.
- Ahora mismo tienen audio todos menos **Rosemon** y **Beidou**.

## Progreso
Debajo del calendario aparece **Tus regalos**: una barra de progreso y la lista de lo que ya abrió,
con si ya lo descargó o no. Tocar uno lo vuelve a abrir.

## Probar antes de entregarlo (panel 🧪)
Con `modoPrueba: true` en `regalos.js` aparece un botón 🧪 abajo a la izquierda:
- **Simular que hoy es…**: elige cualquier fecha y el calendario se comporta como ese día.
- **Desbloquear todo**: simula el 25 de diciembre, así puedes abrir los 24.
- **Fecha real**: vuelve a la fecha de hoy.
- **Vista previa**: abre puertas sin que queden marcadas como abiertas.
- **Reiniciar**: cierra todas las puertas y borra respuestas y descargas.

La fecha simulada se recuerda en tu navegador hasta que pulses *Fecha real*.

⚠️ **Antes de enviarle el enlace**: pon `modoPrueba: false` y vuelve a subirlo.
Así desaparece el botón 🧪 y ella no puede adelantar días.

## Subir a GitHub Pages
1. Crea un repositorio nuevo en GitHub (ej. `adviento`), público.
2. Sube los 4 archivos (`index.html`, `styles.css`, `app.js`, `regalos.js`) y las carpetas `img/` y `audio/` con **Add file → Upload files** (puedes arrastrar la carpeta entera).
3. Ve a **Settings → Pages** → *Source*: `Deploy from a branch` → rama `main`, carpeta `/ (root)` → **Save**.
4. En 1–2 minutos estará en `https://TU-USUARIO.github.io/adviento/`.

## Cómo funciona
- El día N se desbloquea el N de diciembre (hora de su celular) y se queda disponible después.
- Lo que abre se guarda **en su navegador**: tu celular y el de ella tienen datos separados, así que lo que tú pruebes no le afecta.
  Si ella cambia de celular o borra datos, se verá como sin abrir (los días siguen bloqueados igual por fecha).
- ⚠️ Si abre el enlace desde WhatsApp/Instagram, se abre en el navegador de esa app, que guarda aparte.
  Lo ideal: que lo abra en Chrome/Safari y lo añada a la pantalla de inicio, y que entre siempre desde ahí.
- **Descargar** crea una imagen PNG con la fecha y hora de descarga y un número de ticket. En celulares también aparece **Enviar** para mandártela directo por WhatsApp, etc.
- Nota: como es una página estática, alguien que sepa podría ver los regalos en el código o cambiar la fecha del celular. Para una novia curiosa normal, es suficiente 😉
