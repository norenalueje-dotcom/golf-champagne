# Golf Champagne

Partidas del grupo, todo scratch: fourball, mejor bola desempata la peor, mejor y peor, suma de golpes, mejor bola medal, medal y match individual y skins. Con TheGolfCards: la app reparte las cartas, se usan desde cada hoyo y quedan apuntadas.

- `index.html`: la página.
- `css/estilos.css`: colores y diseño.
- `js/campos.js`: campos de Asturias (datos de la RFEG).
- `js/base.js`, `calculos.js`, `juegos.js`, `vistas.js`, `acciones.js`, `arranque.js`: el código.
- `js/store.js`: la conexión con Supabase (tabla `champ_docs`).
- `supabase-champagne.sql`: lo que hay que ejecutar una vez en Supabase para crear la base de datos y el PIN.

Cualquiera con el enlace puede ver las partidas. Para apuntar hace falta el PIN del grupo.

## Avisos al móvil (cuando te juegan una carta)

- `worker.js` atiende `/api/…` y manda los avisos (Web Push). El resto de la web se sirve tal cual.
- `sw.js` muestra los avisos en el móvil. `manifest.webmanifest` e `icono-*.png` permiten poner la app en la pantalla de inicio (en iPhone es obligatorio para recibir avisos).
- La clave para firmar los avisos está en Cloudflare como secreto `PUSH_KEY` (se crea con `clave-avisos.html`). No se guarda en ningún archivo.
- `supabase-avisos.sql` crea la tabla `champ_push` (qué móvil es de qué jugador) y sus funciones. Nadie puede leer la tabla desde la web; para mandar un aviso hace falta el PIN del grupo.
