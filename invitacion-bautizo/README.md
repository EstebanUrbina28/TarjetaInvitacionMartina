# Invitación digital – Mi Bautizo

## Diseño visual actualizado
La página usa una composición de dos paneles inspirada en la imagen de referencia: invitación a la izquierda y confirmación a la derecha. En pantallas pequeñas se apilan verticalmente. Sustituye los archivos de ejemplo por fotografías propias; las flores y mariposas decorativas se representan inicialmente con elementos CSS/emoji y pueden sustituirse por PNG transparentes.

Proyecto estático para GitHub Pages con Google Apps Script y Google Sheets.

## 1. Abrir localmente
1. Descomprime el ZIP.
2. Abre la carpeta en Visual Studio Code.
3. Instala la extensión Live Server.
4. Abre `index.html` con Live Server.
5. Sustituye `assets/img/foto-nina.jpg` por una foto autorizada y conserva ese nombre.

## 2. Crear Google Sheets
1. Crea una hoja de cálculo en Google Sheets.
2. Copia el ID de la URL: `https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID/edit`.
3. En Extensiones > Apps Script, abre el editor.
4. Copia el contenido de `google-apps-script/Code.gs` en `Code.gs`.
5. En Configuración del proyecto > Propiedades del script, crea:
   - `SPREADSHEET_ID`: el ID de la hoja.
   - `ADMIN_PASSWORD`: una contraseña larga, única y privada.
6. Guarda y ejecuta `setup()` una vez desde el editor; concede los permisos solicitados.
7. Implementar > Nueva implementación > Aplicación web.
   - Ejecutar como: tú.
   - Quién tiene acceso: cualquier usuario (si tu cuenta/Workspace lo permite).
8. Copia la URL terminada en `/exec` y pégala en `js/config.js`, en `appsScriptUrl`.

**Importante sobre el formulario:** la página envía la confirmación a la Web App. El navegador usa `no-cors`, por lo que no puede leer la respuesta del servidor; el mensaje de la página confirma el envío de la solicitud, no verifica individualmente que la fila se haya escrito. Comprueba los registros en la pestaña `Asistencias` durante las pruebas. Para confirmación verificable al usuario se requiere una estrategia adicional de proxy/CORS o una página de respuesta alojada en Apps Script.

## 3. Probar la conexión
1. Publica la Web App.
2. Configura `appsScriptUrl`.
3. Abre la invitación y envía una respuesta de prueba.
4. Comprueba que se creó una fila en `Asistencias`.
5. Prueba el panel en `admin.html` con la contraseña `ADMIN_PASSWORD`.
6. Comprueba los cambios en la pestaña `Configuracion` y recarga la invitación.

## 4. Publicar en GitHub Pages
1. Crea un repositorio público en GitHub.
2. Sube el contenido de esta carpeta (no la carpeta contenedora duplicada).
3. En Settings > Pages, selecciona Deploy from a branch.
4. Selecciona `main` y `/ (root)` y guarda.
5. Espera a que GitHub muestre la URL publicada.

## 5. Vista previa de WhatsApp (Open Graph)
Edita en `index.html` `og:image` y `og:url` con las direcciones públicas reales de GitHub Pages. `og:image` debe ser una URL absoluta HTTPS, accesible sin iniciar sesión. Sube la foto de portada a `assets/img/portada.jpg` y usa la URL pública correspondiente. WhatsApp puede conservar caché; después de cambiar metadatos puede tardar en actualizar la tarjeta.

## 6. Seguridad y privacidad
- La hoja debe permanecer privada; comparte solo con administradores de confianza.
- No pongas `ADMIN_PASSWORD` ni `SPREADSHEET_ID` como secretos en archivos públicos.
- La URL de Apps Script será pública: cualquiera podría intentar enviar registros. Añade controles contra spam/cuotas antes de usar en un evento real.
- El panel requiere contraseña validada en Apps Script; no uses una contraseña real reutilizada en otros servicios.
- Evita publicar datos personales innecesarios. Obtén autorización para publicar fotografías de menores.
- No se debe confiar en la cantidad de personas enviada por el navegador: valida siempre del lado de Apps Script.

## 7. Archivos
- `index.html`: invitación pública.
- `admin.html`: panel de edición.
- `css/`: estilos.
- `js/`: comportamiento y configuración pública.
- `google-apps-script/Code.gs`: backend de Apps Script.
- `assets/`: fotografía y música (añade tus archivos).

## Limitaciones conocidas de esta versión inicial
- La confirmación se envía con `no-cors`; el frontend no puede distinguir un guardado exitoso de un error HTTP. Verifica cada prueba en Sheets.
- La fotografía introducida en el panel debe tener una URL pública HTTPS. No hay carga directa de archivos en esta versión inicial.
- Los metadatos Open Graph deben estar en el HTML publicado y no pueden cambiar dinámicamente por JavaScript para los rastreadores de WhatsApp.
