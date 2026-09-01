CATÁLOGO A6K · v0.5 · PROVEEDORES
===================================

Esta versión mantiene el catálogo que ya funciona y añade:

- Gestión de proveedores desde PRIVADO en el teléfono.
- Campo para pegar una URL Yupoo.
- Primera importación configurable: 12, 30 o 50 artículos recientes.
- Revisión automática programada cada 15 minutos.
- Después de la primera carga, solo se añaden álbumes nuevos.
- Copia local de la portada en images/catalog/*.webp.
- Las imágenes se vuelven a codificar y no conservan EXIF del origen.
- /publico no recibe proveedor, URL Yupoo ni ID de álbum.
- /privado/origenes conserva esa información para los administradores.

PASOS DE INSTALACIÓN

1. FIREBASE
Realtime Database -> Reglas.
Pega firebase_rules_v0_5.json y pulsa Publicar.

2. GITHUB
Sube los archivos de esta versión al repositorio.
El workflow debe quedar exactamente en:
.github/workflows/sync-yupoo.yml

3. CUENTA DE SERVICIO
Firebase -> Configuración del proyecto -> Cuentas de servicio
-> Generar nueva clave privada.
Se descargará un JSON.

NO SUBAS ESE JSON AL REPOSITORIO.

4. SECRETO DE GITHUB
Repositorio -> Settings -> Secrets and variables -> Actions
-> New repository secret

Nombre:
FIREBASE_SERVICE_ACCOUNT

Valor:
pega TODO el contenido del JSON descargado de Firebase.

5. PRIMERA SINCRONIZACIÓN
GitHub -> Actions -> Sincronizar catálogos Yupoo
-> Run workflow.

6. USO NORMAL
PWA -> Privado -> inicia sesión.
Pega URL del proveedor y pulsa Añadir proveedor.
El sistema lo revisará automáticamente.

NOTA
La sincronización usa selectores de la estructura actual de Yupoo
(a.album__main y data-origin-src). Si Yupoo cambia su estructura
o bloquea temporalmente la conexión, no se borra ningún artículo;
el proveedor mostrará el error en la zona privada.
