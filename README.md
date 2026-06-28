# Makers Colombia por Venezuela — Registro de Donación Médica

Este proyecto es una aplicación web responsiva e interactiva (Single Page Application - SPA) inspirada en la plataforma original de Makers Colombia por Venezuela para el registro de producción y donación de férulas médicas. 

La aplicación está construida utilizando **HTML5**, **JavaScript (ES6+)**, **CSS3** y **Bootstrap 5**, con un diseño premium en modo oscuro y efectos de glassmorphism.

---

## 🚀 Características Principales

1. **Base de Datos Simulada en `localStorage`**: Todos los usuarios, modelos creados y registros de producción se guardan localmente en el navegador para garantizar la persistencia de datos durante las pruebas.
2. **Rol de Maker**:
   - **Registro de producción**: Incrementa unidades fabricadas y entregadas para cualquier pieza con un modal interactivo (Bottom Sheet).
   - **Crear nuevos modelos**: Permite subir fotos y variantes para registrar nuevas piezas en el catálogo que otros makers pueden ver y actualizar.
   - **Historial y CSV**: Descarga el historial general de producción en formato CSV para análisis en Excel.
3. **Rol de Admin**:
   - **Gestión de Roles**: Permite ascender o descender a cualquier usuario registrado de manera interactiva (Maker ↔ Admin).
   - **Gestión de Prioridad**: Administra el catálogo de piezas alternando el nivel de prioridad ("Alta Prioridad" vs "Normal") para destacar las piezas críticas en la parte superior del catálogo.
4. **Visual Dashboard**: Panel interactivo de Estadísticas (KPIs de producción, barra de progreso por modelo, listado de empresas participantes) con filtrado en tiempo real por fecha, país y fabricante.

---

## 🔑 Credenciales de Acceso Rápido (Demo)

Para facilitar la evaluación, se ha incluido una sección de **Inicio Rápido (Demo)** al pie de la página de Login. Se puede alternar entre roles haciendo clic en los botones correspondientes:

* **Maker 1 (Carlos Mendoza)**:
  * Correo: `maker1@makers.org`
  * Contraseña: `maker123`
* **Maker 2 (Elena Rivas)**:
  * Correo: `maker2@makers.org`
  * Contraseña: `maker123`
* **Administrador Principal**:
  * Correo: `admin@makers.org`
  * Contraseña: `admin123`

*Nota: También es posible registrarse como un nuevo Maker ingresando Nombre, País y Empresa/Emprendimiento en el formulario de registro.*

---

## 💻 Instrucciones para Ejecutar

Al ser una aplicación de una sola página basada puramente en el cliente (SPA), no requiere de ningún servidor de backend o instalación de dependencias complejas. 

1. **Abrir directamente**:
   * Simplemente haz doble clic sobre el archivo `index.html` para abrirlo en cualquier navegador web moderno (Google Chrome, Firefox, Microsoft Edge, Safari).

2. **Servidor Local (Opcional)**:
   * Si deseas servir la aplicación a través de un servidor local de desarrollo, abre una terminal en la raíz del proyecto y ejecuta:
     ```bash
     npx -y live-server
     ```
     o
     ```bash
     npx -y serve
     ```
     Luego abre `http://localhost:3000` o la dirección que indique la consola.

---

## ⚙️ Restablecer la Base de Datos

Si deseas borrar los registros de prueba y restaurar el catálogo al estado inicial de demostración:
1. Haz clic en el botón de **Configuración (⚙️)** en la parte superior derecha de la aplicación.
2. Presiona el botón de **Restablecer Valores Demo** y confirma la advertencia. La aplicación recargará la base de datos local y te enviará de vuelta a la pantalla de login.
