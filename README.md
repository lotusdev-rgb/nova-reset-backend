# NOVA RESET STUDIO

Página Conoce NOVA y Test Ikigai Profesional, preparada para alojarse como un solo proyecto en Vercel.

## Páginas

- `/` presenta NOVA RESET STUDIO, Arlene, los tres modos, soluciones y cinco proyectos.
- `/test.html` contiene el test Ikigai de siete pasos y el reporte orientativo.
- El formulario del test envía el reporte a `/api/send-email` únicamente después de que la persona indique su correo y pulse enviar.

## Correo del test

La ruta `api/send-email.js` usa Nodemailer y las variables privadas ya configuradas en el proyecto Vercel anterior:

- `EMAIL_USER`
- `EMAIL_PASS`
- `ALLOWED_ORIGIN` (se acepta además el mismo origen del proyecto)

El reporte se envía a la dirección escrita por la persona que completó el test. El proyecto no guarda respuestas en una base de datos ni envía una copia oculta al propietario.

No subas archivos `.env` ni claves al repositorio. `.gitignore` excluye los archivos de entorno locales.

## Conexión con el Vercel recuperado

El proyecto existente `nova-reset-backend` conserva el dominio y las variables SMTP. Para publicar este sitio completo, conecta el repositorio nuevo a ese proyecto y conserva sus variables. El proyecto usa la raíz del repositorio y no requiere framework ni paso de compilación.

Tras conectar el repositorio, Vercel publicará la página principal y el test en el mismo dominio. El envío quedará en `/api/send-email` y usará el remitente Gmail almacenado en Vercel.

## Archivos

- `index.html`, `styles.css`, `script.js`, `favicon.svg`: página Conoce NOVA restaurada desde el paquete visual aprobado.
- `test.html`, `style.css`, `test-app.js`: test Ikigai.
- `api/send-email.js`: integración SMTP del backend local.
- `assets/`: imágenes de NOVA y los proyectos.