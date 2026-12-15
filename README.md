# Inkverse

Aplicación web desarrollada con React como proyecto académico de la asignatura **Desarrollo de Aplicaciones Móviles (804480)** del CITM - UPC.

Inkverse es una aplicación para explorar universos de ficción y descubrir información sobre diferentes obras y sus relaciones, teniendo en cuenta aspectos como la cronología, la fidelidad y los spoilers.

## Equipo

Proyecto desarrollado por:

- **Paula**
- **Andrea**
- **Ovi**

## Tecnologías

- React
- JavaScript
- CSS
- Vite
- Git y GitHub

## Instalación y ejecución

### Requisitos

- Node.js
- npm

### 1. Clonar el repositorio

```bash
git clone https://github.com/DAM-CITM-26/inkverse.git
```

### 2. Acceder al proyecto

```bash
cd inkverse
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Ejecutar el servidor de desarrollo

```bash
npm run dev
```

Vite mostrará en la terminal la dirección local para abrir la aplicación en el navegador.

## Estructura del proyecto

```text
inkverse/
├── public/
├── docs/
├── src/
│   ├── assets/
│   ├── data/
│   ├── pages/
│   ├── utils/
│   └── components/
│       ├── atoms
│       ├── components
│       └── navigation
├── index.html
├── package.json
└── README.md
```

## Enlaces

- **Repositorio GitHub:** https://github.com/DAM-CITM-26/inkverse
- **Aplicación de referencia:** https://dam-citm-26.github.io/referencias/inkverse/
- **Tablero Trello:** https://trello.com/b/kIgLwLy5/inktoscreen

## Desarrollo

El proyecto se desarrolla de forma incremental mediante tres sprints. Se utiliza GitHub para gestionar ramas, commits y Pull Requests, y Trello para organizar y realizar el seguimiento de las tareas.

## Pruebas unitarias

El proyecto utiliza Vitest como entorno de pruebas unitarias, integrado en la configuración de Vite mediante el archivo `vite.config.js`.

Las pruebas se ejecutan en un entorno Node.js y se almacenan junto a los archivos que contienen las funciones que se quieren comprobar, utilizando la extensión `.test.js`.

### Comandos disponibles

- `npm run test`: ejecuta todas las pruebas del proyecto, incluyendo las pruebas existentes de Node.js y las de Vitest.
- `npx vitest run`: ejecuta únicamente las pruebas de Vitest.
- `npm run test:watch`: ejecuta las pruebas de Vitest automáticamente cuando se detectan cambios.

### Crear nuevas pruebas

Para añadir una prueba unitaria, se debe crear un archivo con la extensión `.test.js` e importar las herramientas necesarias de Vitest (`describe`, `it` y `expect`), así como la función que se quiere comprobar.

La configuración es compartida por todos los miembros del equipo. No es necesario volver a configurar Vitest. Después de incorporar los cambios del repositorio, basta con ejecutar `npm ci` para instalar las dependencias correspondientes.