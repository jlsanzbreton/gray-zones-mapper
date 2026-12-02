# Pendientes

Estado a 21-11-2026: **publicado**. El sitio `grayzones` de Netlify despliega `main` en grayzonesmapper.com, y `dev` tiene vista previa en `dev--grayzones.netlify.app`.

## 1. Publicar (Netlify, sitio `grayzones`): hecho

- [x] **Deploy settings → Repository:** enlazar a `jlsanzbreton/gray-zones-mapper`.
  - Build command: vacío
  - Publish directory: `.`
  - Production branch: `main`
- [x] **Branch deploys:** activar para `dev` (vista previa en `dev--grayzones.netlify.app`).
- [x] **Domain management:** poner `grayzonesmapper.com` como dominio **principal**. grayzonemapper.com y los `www` redirigen a él.
- [x] **Forms:** activar la detección de formularios (Site configuration → Forms) para el feedback de `/v2/` (formulario `gz-feedback`). Configurar el aviso por correo si se quiere.

## 2. Comprobar en producción: Claude

- [x] Cabeceras de seguridad (CSP, HSTS, etc.) aplicadas en `https://grayzonesmapper.com`.
- [x] Landing, matriz y aviso legal cargan en ES y EN, sin errores de CSP en la consola.
- [x] Redirecciones: `www` → raíz, `http` → `https`, `/matriz` → `/app/`, `/diario/` → `/`.
- [x] grayzonemapper.com (sin «s») → grayzonesmapper.com, conservando la ruta.
- [x] README.md y PENDIENTES.md no se sirven en la web (404).
- [x] HTTPS válido también en `www.grayzonesmapper.com`.

## 3. Comprobar a mano: José

- [x] Instalar la app en el móvil ("Añadir a pantalla de inicio"): icono de la espiral, abre en la matriz y funciona sin conexión.
- [x] Correo a `hola@grayzonesmapper.com`: funciona desde otras cuentas. Desde el propio Gmail de destino no aparece en la bandeja (Gmail oculta lo que te envías a ti mismo).
- [ ] Mandar un correo de prueba a `hola@jlsanzbreton.com` (reenvío recién configurado).
- [x] Verificación en dos pasos activa en GitHub, Netlify y Porkbun.

## 4. Después

- [x] Enlazar Gray Zones desde jlsanzbreton.com: sección 05 (PR 17, fusionado el 22-11-2026), con versión inglesa en /en/, tono de autoría, sin nombre de empresa ni CV, y cabeceras de seguridad.
- [x] Enlaces de vuelta desde grayzonesmapper.com a jlsanzbreton.com (o /en/), con línea de autoría y datos estructurados.
- [ ] Risks In Sync: enlace de autoría a jlsanzbreton.com/en/ (bloque en About, pie y datos estructurados). Propuesto como tarea aparte.
- [ ] Traer el diario (`gray-zones-v3`) a `/diario/`, adaptado a la matriz. Lentes en inglés.
- [ ] Ejemplos de crisis y siniestros en la matriz (ES/EN), para el vídeo de crisis management, y orientar la landing de grayzonesmapper.com en esa línea.
- [ ] Rehacer el teaser PDF (`jose-website/public/assets/gray-zones-teaser.pdf`): describe el diario viejo (lentes en español, nivel de niebla 1–7), no la matriz actual. Ya no se enlaza desde la web ni desde `llms.txt`.
- [ ] Curso de Gray Zones en la parte privada de jlsanzbreton.com (`/courses/<id>/` con rol de Netlify Identity y carpeta de tutor en `tutor/cursos/`).
- [ ] Renovar `Expires` en `/.well-known/security.txt` antes de noviembre de 2027.
- [ ] Si algún día vuelve la lista de correo: política de privacidad con consentimiento y, si hay actividad económica, aviso legal con NIF y domicilio (LSSI).

## 5. Matriz v2 en `/app/` (rama `v2-matriz-diario`)

Matriz con el criterio «sin decidir» y diario de elementos por lente, según `propuesta-matriz-diario-v2.3`. Guarda los mapas solo en el navegador (IndexedDB, `v2/db.js`). Colores: `paleta-B-v1.4/palette.json`.

- [ ] José revisa la vista previa antes de fusionar nada en `dev` o `main`.
- [x] Activar Netlify Forms y comprobar un envío real del feedback (llega por correo).
- [ ] Revisar los textos ES y, sobre todo, la traducción EN (hecha por Claude, sin revisión).
- [x] La v2 sustituye a `/app/` (José, 02-12-2026). Los enlaces v1 (`#3121`) se abren con el aviso de escala anterior; `/v2/` redirige a `/app/`.
- Al cambiar `app/app.js` o `app/db.js`, sube el `?v=` de su `<script>` en `app/index.html` **y** en la lista `PRECACHE` de `sw.js`, y sube `VERSION`.
