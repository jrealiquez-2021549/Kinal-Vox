================================================================
                     KINAL-VOX
            Sistema de Gestión de Opiniones
================================================================

DESCRIPCIÓN
-----------
Kinal-Vox es un sistema de gestión de opiniones similar a las
publicaciones de Facebook. Permite a los usuarios crear cuentas,
publicar opiniones y comentar en las publicaciones de otros.

El sistema está dividido en DOS APIs que deben correr al mismo tiempo:

  - AuthOpiniones  → Maneja autenticación y usuarios (Puerto 3005)
  - Kinal-Vox      → Maneja publicaciones y comentarios  (Puerto 3006)


================================================================
REQUISITOS PREVIOS
================================================================

Tener instalado:
  - Node.js
  - pnpm  (o npm)
  - Docker Desktop (para la base de datos PostgreSQL)
  - MongoDB corriendo localmente en el puerto 27017


================================================================
PASO 1 — LEVANTAR AuthOpiniones (Puerto 3005)
================================================================

1. Abrir una terminal
2. Entrar a la carpeta del proyecto de autenticación:

   cd ruta\AuthOpiniones

3. Ejecutar el siguiente comando para levantar la base de datos PostgreSQL (Docker):
   
   docker run -d --name kinal-vox-postgres -e POSTGRES_DB=KinalVoxAuth -e POSTGRES_USER=root -e POSTGRES_PASSWORD=admin -p 5436:5432 postgres:16

Verificar que el contenedor esté corriendo:

  docker ps

Debe aparecer "kinal-vox-postgres" en la lista con estado "Up".

4. Instalar dependencias (solo la primera vez):

   pnpm install

5. Correr el servidor:

   pnpm run dev

Cuando esté listo verás en consola:
  - "PostgreSQL | Connected to PostgreSQL"
  - "Rol ADMIN creado"
  - "Rol USER creado"
  - "ADMIN_GENERAL creado automáticamente"

El admin por defecto que se crea es:
  Email:    admin@kinalvox.com
  Password: Admin123!

IMPORTANTE: Dejar esta terminal abierta.

================================================================
PASO 4 — LEVANTAR Kinal-Vox (Puerto 3006)
================================================================

1. Abrir OTRA terminal
2. Entrar a la carpeta del proyecto principal:

   cd ruta\Kinal-Vox

3. Instalar dependencias (solo la primera vez):

   pnpm install

4. Correr el servidor:

   pnpm run dev

Cuando esté listo verás en consola:
  - "MongoDB | conectado a la base de datos kinalVox"
  - "Kinal-Vox Server corriendo en el puerto 3006"

IMPORTANTE: Dejar esta terminal abierta también.


================================================================
PASO 4 — VERIFICAR QUE TODO FUNCIONA
================================================================

Abrir el navegador o Postman y hacer GET a:

  http://localhost:3006/kinalVox/v1/health

Debe responder:
  {
    "status": "Healthy",
    "service": "Kinal-Vox Server"
  }


================================================================
USO EN POSTMAN — AUTENTICACIÓN
================================================================

BASE URL AUTH:  http://localhost:3005
BASE URL APP:   http://localhost:3006/kinalVox/v1

Todas las rutas privadas requieren el header:
  Key:   Authorization
  Value: Bearer <token>


--- REGISTRAR USUARIO ---
POST  http://localhost:3005/api/auth/register

Body (JSON):
{
  "name": "Juan Pérez",
  "username": "juanperez",
  "email": "juan@example.com",
  "password": "Password123!"
}

La respuesta incluye un "verificationToken", copiarlo.


--- VERIFICAR CUENTA ---
GET  http://localhost:3005/api/auth/verify/<verificationToken>

Reemplazar <verificationToken> por el token recibido al registrarse.
Sin este paso el usuario no puede hacer login.


--- LOGIN ---
POST  http://localhost:3005/api/auth/login

Body (JSON):
{
  "identifier": "juanperez",
  "password": "Password123!"
}

También se puede usar el email como identifier:
{
  "identifier": "juan@example.com",
  "password": "Password123!"
}

La respuesta devuelve un "token". Copiarlo para usarlo en Kinal-Vox.


--- LOGIN ADMIN ---
POST  http://localhost:3005/api/auth/login

Body (JSON):
{
  "identifier": "admin@kinalvox.com",
  "password": "Admin123!"
}


================================================================
USO EN POSTMAN — PUBLICACIONES (Posts)
================================================================

--- VER CATEGORÍAS DISPONIBLES ---
GET  http://localhost:3006/kinalVox/v1/posts/categories
Token: USER o ADMIN

Categorías disponibles:
  Tecnología, Política, Deportes, Entretenimiento,
  Ciencia, Educación, Salud, Economía, Cultura, Otros


--- CREAR PUBLICACIÓN ---
POST  http://localhost:3006/kinalVox/v1/posts
Token: USER o ADMIN

Body (JSON):
{
  "title": "Mi opinión sobre la inteligencia artificial",
  "category": "Tecnología",
  "content": "Creo que la IA está transformando el mundo de formas increíbles."
}


--- LISTAR TODAS LAS PUBLICACIONES ---
GET  http://localhost:3006/kinalVox/v1/posts
Token: USER o ADMIN

Filtros opcionales (Query Params):
  ?category=Tecnología
  ?page=1&limit=10


--- VER UNA PUBLICACIÓN CON SUS COMENTARIOS ---
GET  http://localhost:3006/kinalVox/v1/posts/<id_del_post>
Token: USER o ADMIN

Reemplazar <id_del_post> por el _id devuelto al crear el post.


--- VER MIS PUBLICACIONES ---
GET  http://localhost:3006/kinalVox/v1/posts/my-posts
Token: USER o ADMIN


--- EDITAR PUBLICACIÓN ---
PUT  http://localhost:3006/kinalVox/v1/posts/<id_del_post>
Token: Solo el autor o ADMIN

Body (JSON) — solo los campos a cambiar:
{
  "title": "Título corregido",
  "content": "Contenido actualizado."
}

Si otro usuario intenta editar una publicación ajena
recibirá un error 403 Forbidden.


--- ELIMINAR PUBLICACIÓN ---
DELETE  http://localhost:3006/kinalVox/v1/posts/<id_del_post>
Token: Solo el autor o ADMIN

Al eliminar una publicación también se eliminan sus comentarios.
Si otro usuario intenta eliminar una publicación ajena
recibirá un error 403 Forbidden.


================================================================
USO EN POSTMAN — COMENTARIOS
================================================================

--- CREAR COMENTARIO ---
POST  http://localhost:3006/kinalVox/v1/comments
Token: USER o ADMIN

Body (JSON):
{
  "postId": "<_id del post donde se comenta>",
  "content": "Estoy completamente de acuerdo con esta opinión."
}


--- LISTAR COMENTARIOS DE UNA PUBLICACIÓN ---
GET  http://localhost:3006/kinalVox/v1/comments?postId=<id_del_post>
Token: USER o ADMIN


--- VER UN COMENTARIO POR ID ---
GET  http://localhost:3006/kinalVox/v1/comments/<id_del_comentario>
Token: USER o ADMIN


--- VER MIS COMENTARIOS ---
GET  http://localhost:3006/kinalVox/v1/comments/my-comments
Token: USER o ADMIN


--- EDITAR COMENTARIO ---
PUT  http://localhost:3006/kinalVox/v1/comments/<id_del_comentario>
Token: Solo el autor o ADMIN

Body (JSON):
{
  "content": "Comentario corregido con mejor redacción."
}

Si otro usuario intenta editar un comentario ajeno
recibirá un error 403 Forbidden.


--- ELIMINAR COMENTARIO ---
DELETE  http://localhost:3006/kinalVox/v1/comments/<id_del_comentario>
Token: Solo el autor o ADMIN

Si otro usuario intenta eliminar un comentario ajeno
recibirá un error 403 Forbidden.


================================================================
RESUMEN DE PERMISOS
================================================================

  Acción                        | USER          | ADMIN
  ------------------------------|---------------|---------------
  Registrarse / Login           | Público       | Público
  Ver perfil propio             | Sí            | Sí
  Cambiar contraseña            | Solo la suya  | No aplica
  Crear publicación             | Sí            | Sí
  Listar publicaciones          | Sí            | Sí
  Editar publicación            | Solo la suya  | Cualquiera
  Eliminar publicación          | Solo la suya  | Cualquiera
  Crear comentario              | Sí            | Sí
  Listar comentarios            | Sí            | Sí
  Editar comentario             | Solo el suyo  | Cualquiera
  Eliminar comentario           | Solo el suyo  | Cualquiera


================================================================
NOTAS IMPORTANTES
================================================================

- Los perfiles de usuario NO se eliminan para mantener la
  integridad de las publicaciones y comentarios existentes.

- Las publicaciones y comentarios eliminados son "soft delete",
  es decir, se desactivan pero no se borran de la base de datos.

- El token del login tiene una expiración de 30 minutos.
  Si expira, volver a hacer login para obtener uno nuevo.

- AuthOpiniones (puerto 3005) DEBE estar corriendo antes de
  iniciar Kinal-Vox, ya que este depende de él para validar tokens.

- MongoDB debe estar corriendo en localhost:27017 antes de
  iniciar Kinal-Vox.

================================================================