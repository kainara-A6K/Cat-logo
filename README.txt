CATÁLOGO PWA v0.4
=================

CAMBIO PRINCIPAL
- Se elimina el PIN demo 2468.
- La zona Privado usa Firebase Authentication con correo + contraseña.
- Después de autenticar, la app intenta leer /privado con el ID token de Firebase.

LO QUE NO CAMBIA
- Diseño general.
- Productos públicos desde Firebase /publico.
- Fallback a products.json y después a demo.
- Filtros, buscador, favoritos, catálogo y navegación.

SEGURIDAD
- La contraseña nunca se guarda en el código.
- La sesión se mantiene solo en memoria mientras la página está abierta.
- Realtime Database decide el acceso mediante tus reglas y auth.uid.
- La API key web de Firebase identifica la app; las reglas de Firebase son las que protegen /privado.

PRUEBA
1. Sube index.html, app.js y sw.js.
2. Espera el despliegue de GitHub Pages.
3. Abre la PWA y pulsa Privado.
4. Introduce el correo y contraseña del usuario administrador de Firebase.
5. Si /privado sigue vacío, debe mostrar:
   Acceso: Autorizado ✓
   /privado: Todavía está vacío

NO hace falta añadir datos privados todavía.
