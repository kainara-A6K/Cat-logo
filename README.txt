CATÁLOGO PWA v0.1
=================

OBJETIVO
- Base móvil/PWA para revisar artículos de múltiples proveedores.
- Estilo oscuro con naranja.
- Códigos públicos propios: CAT-000001, etc.
- Favoritos, novedades, publicados y búsqueda.
- Zona privada visual preparada.

IMPORTANTE SOBRE SEGURIDAD
Esta versión es SOLO una maqueta funcional del frontal.
El PIN 2468 es únicamente para probar la interfaz y NO es seguridad real.
Cuando conectemos el backend, proveedor, URL Yupoo e ID de álbum se almacenarán
solo en la parte privada del servidor. La API pública nunca devolverá esos campos.

SIGUIENTE PASO
1. Crear backend/API.
2. Base de datos separando datos públicos y privados.
3. Importador de catálogo del primer proveedor.
4. Detección de altas/novedades sin duplicados.
5. Autenticación real del administrador.
6. Publicar la PWA online para usarla desde teléfono sin PC.

PRUEBA LOCAL
La PWA necesita servirse por HTTP/HTTPS para que el service worker funcione.
En un PC con Python:
  python -m http.server 8080
Luego abrir:
  http://localhost:8080

PIN DEMO: 2468
