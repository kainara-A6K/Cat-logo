CATÁLOGO PWA v0.3
=================

CAMBIO
La PWA intenta leer primero:
https://catalogo-a6k-default-rtdb.europe-west1.firebasedatabase.app/publico

RED DE SEGURIDAD
1. Firebase /publico
2. products.json
3. Productos demo internos

Así, si Firebase está vacío o falla, la aplicación sigue funcionando.

PRIVACIDAD
- Esta versión NO consulta /privado.
- Proveedor, URL Yupoo e ID de álbum no se incluyen en los datos públicos.
- La autenticación real de administrador se añadirá después.

PRUEBA
Importa firebase_datos_prueba_v0_3.json en la raíz de Realtime Database.
Después la PWA deberá mostrar CAT-000101 y el estado:
Conectado · Firebase
