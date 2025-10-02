# Next Tienda App

Next Tienda App es una plataforma moderna para la gestión de pedidos en un quiosco o cafetería. Este proyecto incluye dos paneles: uno para los administradores y otro para los usuarios, ofreciendo una experiencia fluida y optimizada para ambos roles.

## 🚀 Tecnologías Utilizadas

Este proyecto fue desarrollado utilizando las siguientes tecnologías y herramientas:

- **Next.js**: Framework de React para aplicaciones web modernas.
- **React**: Biblioteca para construir interfaces de usuario.
- **TypeScript**: Tipado estático para un desarrollo más robusto.
- **Prisma**: ORM para la gestión de la base de datos.
- **MongoDB**: Base de datos para guardar la información.
- **TailwindCSS**: Framework de CSS para un diseño rápido y responsivo.
- **SWR**: Manejo de datos en tiempo real con revalidación automática.
- **Zod**: Validación de esquemas de datos.
- **React Toastify**: Notificaciones elegantes y personalizables.
- **Zustand**: Manejo de estado simple y escalable.
- **Cloudinary**: Gestión de imágenes en la nube.

## 🌟 Características

- **Panel de Administración**:
  - Gestión de productos y pedidos.
  - Actualización en tiempo real de los pedidos completados.
  - Interfaz intuitiva y responsiva.

- **Panel de Usuario**:
  - Selección de productos y creación de pedidos.
  - Visualización del estado del pedido en tiempo real.
  - Diseño optimizado para dispositivos móviles.

- **Otras Funcionalidades**:
  - Validación de datos con Zod.
  - Notificaciones en tiempo real con React Toastify.
  - Integración con Cloudinary para la gestión de imágenes.

## 📸 Capturas de Pantalla

### Vista del Panel de Administración

<div align="center">
  <img src="public/assets/nextquiosco_2.png" alt="Captura de pantalla de la web" style="max-width: 100%; width: 600px;">
</div>

### Vista del Panel de Usuario

<div align="center">
  <img src="public/assets/nextquiosco_3.png" alt="Captura de pantalla de la web" style="max-width: 100%; width: 600px;">
</div>

### Vista Responsiva

<div align="center">
  <img src="public/assets/nextquiosco_1.png" alt="Captura de pantalla de la web" style="max-width: 100%; width: 600px;">
</div>

## 🌐 Demo en Vivo

Puedes probar la aplicación en los siguientes enlaces:

- **Panel de Administración**: [https://next-tienda-one.vercel.app/admin/products](https://next-tienda-one.vercel.app/admin/products)
- **Panel de Usuario**: [https://next-tienda-one.vercel.app/order/cafe](https://next-tienda-one.vercel.app/order/cafe)
- **Vista de retiro de ordenes**: [https://next-tienda-one.vercel.app/order/cafe](https://next-tienda-one.vercel.app/orders)

## 🛠️ Instalación y Uso

Sigue estos pasos para ejecutar el proyecto localmente:

1. Clona este repositorio:
   ```
   git clone https://github.com/leamartinez1707/next-tienda.git
   cd next-tienda
   ```
2. Instala las dependencias
   ```
    npm install
   ```
3. Configura las variables de entorno: Crea un archivo .env en la raíz del proyecto y agrega las variables necesarias para la conexión a la base de datos y Cloudinary.
4.Ejecuta el servidor de desarrollo:
    ```
    npm run dev
    ```
5. Abre la aplicación en tu navegador en http://localhost:3000.

## Nueva sección: Penalizaciones

Se añadió una ruta de administración en ` /admin/penalties ` que permite:

- Buscar usuarios por nombre, apellido, correo o matrícula
- Ver su último préstamo
- Aplicar una penalización temporal (1-7 días) o ilimitada
- Visualizar penalizaciones activas (no expiradas o ilimitadas)
 - Revocar penalizaciones (levantar)
 - Historial paginado con filtros (activos / expirados / todos)
 - Badge e indicador en header si el usuario está penalizado
 - Bloqueo de creación de préstamos cuando hay penalización activa
 - Registro de quién impuso (adminId) y posible revocación (revokedAt)

### Esquema de datos

Se extendió el modelo `Penalty` con los campos:

```
durationDays Int?      // número de días (1-7) si aplica
unlimited    Boolean   // true si es indefinida
expiresAt    DateTime? // fecha de expiración calculada
adminId      Int?       // admin que impone
revokedAt    DateTime?  // si se levanta
```

Si la migración fallara por permisos en la base (ej. Render sin SUPERUSER), ejecutar localmente y luego desplegar la migración, o crear manualmente las columnas:

```sql
ALTER TABLE "Penalty" ADD COLUMN "durationDays" INTEGER;
ALTER TABLE "Penalty" ADD COLUMN "unlimited" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Penalty" ADD COLUMN "expiresAt" TIMESTAMP;
ALTER TABLE "Penalty" ALTER COLUMN "amount" SET DEFAULT 0;
```

### Próximas mejoras sugeridas

- Botón para remover/cancelar penalización activa
- Mostrar histórico completo paginado
- Indicador visual en perfil de usuario si está penalizado
- Middleware que bloquee creación de nuevos préstamos si usuario tiene penalización activa
### Estructura del Proyecto
    
    next-quiosco-app/
    ├── actions/          # Acciones del servidor
    ├── components/       # Componentes reutilizables
    ├── prisma/           # Configuración y esquemas de Prisma
    ├── public/           # Archivos estáticos
    ├── app/              # Código fuente principal y Paginas
    ├── src/              # Utilidades y Store
    
## Contacto

### Si tienes alguna consulta o sugerencia, no dudes en contactarme:

#### Email: leandromartinez.dev@gmail.com
#### Portafolio: https://leandromartinez.dev/