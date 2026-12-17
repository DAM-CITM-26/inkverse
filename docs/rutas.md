# Rutas y navegación de Inkverse

## 1. Objetivo

Definir las rutas del MVP de Inkverse para permitir la navegación entre las diferentes pantallas mediante URLs propias, que puedan compartirse y abrirse directamente.

La navegación utiliza React Router con `HashRouter`; las rutas de la aplicación aparecen después de `/#` en la URL del navegador.

## 2. Tabla de rutas

| Pantalla | Ruta | Descripción |
|---|---|---|
| Home | `/` | Página principal de la aplicación. |
| Discovery + resultados de búsqueda | `/discover` | Exploración de obras y universos. Permite realizar búsquedas mediante el parámetro `?q=`. |
| My Universes | `/universes` | Listado de universos disponibles. |
| Detalle de universo | `/universe/:slug` | Información del universo, incluyendo Route y Fidelity. |
| My Library | `/library` | Biblioteca personal de obras, con filtros por estado. |
| Detalle de obra | `/work/:id` | Datos de una obra externa, selector de estado de biblioteca y reseñas locales asociadas cuando existen. |
| Profile | `/profile` | Información y opciones del perfil del usuario. |
| Notifications | `/notifications` | Pantalla de notificaciones del usuario. |
| NotFound | `*` | Página mostrada cuando se accede a una ruta inexistente. |

## 3. Árbol de rutas

<HashRouter>
<Routes>
└── Layout (BottomNavigation)
    ├── /                → HomePage
    ├── /discover        → DiscoverPage
    ├── /universes       → MyUniversesPage
    ├── /universe/:slug  → UniversePage
    ├── /library         → LibraryPage
    ├── /work/:id        → WorkPage
    ├── /profile         → ProfilePage
    ├── /notifications   → NotificationsPage
    └── *                → ErrorState (página no encontrada)
</Routes>
</HashRouter>

## 4. Parámetros de las rutas

### Parámetros dinámicos

Las siguientes rutas utilizan un identificador dinámico:

- `/universe/:slug`: identifica el universo que se quiere consultar.
- `/work/:id`: identifica la obra que se quiere consultar.

Para `/work/:id`, los formatos admitidos son `wd-Q...` (Wikidata), `ol-OL...W` (Open Library) y `tvmaze-...` (TVmaze). La página obtiene los datos de la API correspondiente. Un ID con formato no válido o una obra inexistente muestra el estado «Work not found»; un error de red o de API permite reintentar.

El parámetro se obtiene mediante `useParams` de React Router.

Si el identificador no corresponde a ningún elemento existente, se mostrará un estado específico de elemento no encontrado dentro de su correspondiente página de detalle.

### Parámetros de búsqueda

La ruta `/discover` permite realizar búsquedas mediante el parámetro de consulta `q`.

Ejemplos:

- `/discover?q=harry+potter`
- `/discover?q=hunger+games`

El parámetro se utilizará para recuperar y mostrar los resultados correspondientes a la búsqueda.

### Navegación entre pantallas

| Desde        | Hacia           | Método |
|--------------|-----------------|--------|
| BottomNav    | Home, discover, my universes, library, profile| NavLink |
| Home (FeaturedUniverse)| /universe/:slug | useNavigate |
| MyUniverses (tarjeta)  | /universe/:slug | useNavigate |
| MyUniverses (banner)   | /discover | Link |
| Profile (notifications) | /notifications | Link |
| Profile (settings) | /settings (pendiente; actualmente cae en la ruta `*`) | Link |

## 5. Organización de la navegación

Las rutas de la aplicación se organizarán mediante React Router.

La navegación principal estará disponible a través de la barra inferior, que permitirá acceder a:

- Home: `/`
- Discovery: `/discover`
- My Universes: `/universes`
- My Library: `/library`
- Profile: `/profile`

La pantalla de Notifications será accesible desde Profile mediante `/notifications`. La pantalla de Settings todavía no está implementada ni tiene una ruta propia.

Las páginas que compartan estructura y navegación podrán utilizar layouts y rutas anidadas mediante `Outlet`.

## 6. Gestión de errores

- Dirección inventada (/loquesea): la ruta `*` muestra `ErrorState` con el mensaje de página no encontrada.
- Slug que no existe (/universe/unknown): la propia página de detalle enseña un aviso de «no encontrado».
- Fallo al pedir datos a la API: estado de error con el botón «Reintentar».
