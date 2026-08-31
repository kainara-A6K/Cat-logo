CATÁLOGO PWA v0.2
=================

CAMBIO ÚNICO RESPECTO A v0.1
Los productos ya no están obligatoriamente incrustados en app.js.
La aplicación intenta leer ./products.json.

SEGURIDAD / NO ROMPER LO EXISTENTE
- El diseño, botones, filtros y navegación se mantienen.
- Si products.json falla, app.js usa automáticamente los mismos productos demo.
- La v0.1 sigue intacta y puede restaurarse en cualquier momento.
- La caché del service worker se ha cambiado a catalogo-v0.2.

PARA CAMBIAR PRODUCTOS DE MOMENTO
Editar products.json.
Ejemplo:
{
  "id": "CAT-000007",
  "title": "Nuevo artículo",
  "cat": "tracksuit",
  "price": "39,90 €",
  "fresh": true,
  "fav": false,
  "published": false,
  "image": "https://..."
}

PRÓXIMO PASO
Sustituir products.json manual por una API/backend.
Los campos privados del proveedor NO deben incluirse nunca en products.json público.

PIN DEMO: 2468
