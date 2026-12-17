# Inkverse — Component Map

## 1. Objective

This document describes the current component structure of Inkverse based on its React implementation.

The goal is to identify the components currently implemented, their responsibilities and how they are organized within the application.

It also documents the components that are planned for future refactoring.

---

## 2. Component hierarchy

Inkverse is organized into pages and reusable components.

### Main application

- `App`
  - `MainLayout`
    - `HomePage`
    - `UniversePage`
    - `ErrorState` (404 fallback)
    - `MyUniversesPage`
    - `WorkPage`
    - `LibraryPage`
    - `ProfilePage`
      - `NotificationsPage`
    - `BottomNavigation`

### Home page

- `HomePage`
  - `Logo`
  - `HomeHero`
  - `SectionHeading`
    - `StatusCard`
  - `SectionHeading`
    - `FeaturedUniverse`
  - `SectionHeading`
    - `ReviewCard`

### Universe page

- `UniversePage`
  - `ErrorState` (when the requested universe does not exist)
  - Universe header (not yet extracted)
  - Universe filters (not yet extracted)
    - `FilterChip`
  - Universe works list (not yet extracted)
    - `WorkCard`
  - `EmptyState` (when the selected filter returns no works)

### My Universes page

- `MyUniversesPage`
  - `DiscoverBanner`
  - `UniverseCard`

### Library page

- `LibraryPage`
  - `FidelityToggle`
  - `StatusTabs`
  - `WorksGrid`
  - `EmptyState` (when no work has been saved yet)

### Work detail page

- `WorkPage`
  - `StatusSelect`
  - `ReviewCard` (one per matching local review)
  - `EmptyState` (when no local reviews match)
  - Loading, error and not-found states

### Profile page

- `ProfilePage`
  - `ProfileActions`
  - `ProfileHeader`
  - `FavouritesSection`
  - `RecentSection`
  - `FeaturedReviewSection`

### Notifications page

- `NotificationsPage`
  - `PageHeader`
  - `ToggleOption`

---

## 3. Implemented reusable components

### 3.1. Atoms

| Component | Description | Properties / Variants |
|---|---|---|
| `Logo` | Displays the Inkverse logo. | Fixed logo. |
| `FilterChip` | Reusable filter button with active and inactive states. | Label / Active / Inactive. |
| `NavigationIcon` | Displays an icon representing a navigation destination. | Selected / Unselected. |
| `ToggleSwitch` | Reusable toggle switch | Acitve / Disabled |
| `UserAvatar` | User profile picture | |

### 3.2. Molecules

| Component | Description | Properties / Variants |
|---|---|---|
| `HomeHero` | Displays the main introductory section of the Home page, including its title and subtitle. | Title / Subtitle. |
| `StatusCard` | Displays a work that the user is currently reading or watching, including its title, format and progress. | Work information / Progress. |
| `UniverseCard` | Displays a universe with its thumbnail, title, number of works and number of formats. | Universe information. |
| `FeaturedUniverse` | Displays a featured universe banner with its cover, title, author, genres and available formats. Includes a favourite button and navigation interaction. | Favourite / Not favourite. |
| `ReviewCard` | Displays a community review. Reviews with spoilers hide their content behind a spoiler warning; the spoiler text is only rendered after the user reveals it. | Review data / `spoiler` / `spoilerText` / `hideSpoilers` (default `true`) / `spoilerWarning` (optional). |
| `WorkCard` | Displays an individual work within a universe, including its title, year and thumbnail. | Work information. |
| `WorksGrid` | Displays a Grid of thumbnails | |
| `Loading` | Displays an animated loading indicator while data is being retrieved. | Message. |
| `ErrorState` | Displays an error with a configurable title and description. Includes an optional retry button when an action is provided. | Title / Message / onRetry. |
| `EmptyState` | Displays a message when no content is available. | Title / Message / Optional action (children). |
| `DiscoverBanner` | Link to DiscoverPage | Title and description |
| `Fidelity Toggle` | Filter works by their fidelity >75% | Contains a ToggleSwitch |
| `ItemCover` | Item thumbnail | Can display works or universes, contains title, and fidelity Tag |
| `PageHeader` | Header with back button and page title | |
| `StatusSelect` | Native select for adding a work to the library or changing its status. Shows a remove button when `onRemove` is provided. | Status / onChange / optional onRemove / label |
| `ProfileActions` | Profile page header | Displays notifications and settings button |
| `ProfileHeader` | Profile user info section| Displays username, name, number of followers and profile picture |
| `ToggleOption` | Option for the notifications section | Title, description and ToggleSwitch|

### 3.3. Navigation and layout components

| Component | Description | Properties / Variants |
|---|---|---|
| `SectionHeading` | Displays a section title and renders a list of cards according to the component type received. | Title / Data / Navigation callback. |
| `BottomNavigation` | Main navigation bar with five destinations. | HomePage / Discovery / Universes / Library / Profile. |
| `FavouritesSection` | Displays all universes marked as favourites | ProfilePage |
| `FeaturedReview` | Displays the ReviewCard with highest rating | ProfilePage |
| `RecentSection` | Similar to FavouritesSection | |


The `BottomNavigation` uses the same navigation structure throughout the application. The selected state changes according to the current page.

`SectionHeading` uses a component registry to determine which card component should be rendered for each data type.

### 3.4. State components

The state components are reusable across pages that depend on external data or need to communicate different content situations to the user.

| Component | Description | Properties |
|---|---|---|
| `Loading` | Indicates that content is being loaded through an animated icon and an informative message. | Message (optional). |
| `ErrorState` | Communicates that an error has occurred. Displays a title, description and an optional Retry button. | Title / Message / onRetry (optional). |
| `EmptyState` | Communicates that no content is available in a particular section. | Title / Message / Optional action (children). |

The `onRetry` property in `ErrorState` is optional. When provided, it is executed when the user clicks the Retry button. This allows the component to be used both for errors that can be retried and for errors such as 404 pages that do not require a retry action.

---

## 4. Page component structure

### 4.1. Home page

The Home page is composed of the following elements:

- `HomePage`
  - `Logo`
  - `HomeHero`
  - Continue Reading section
    - `SectionHeading`
    - `StatusCard`
  - Featured Universe section
    - `SectionHeading`
    - `FeaturedUniverse`
  - Reviews section
    - `SectionHeading`
    - `ReviewCard`

#### Home page components

| Component | Description | Properties |
|---|---|---|
| `Logo` | Main Inkverse logo displayed at the top of Home. | Fixed logo. |
| `HomeHero` | Introductory section with a main title and subtitle. | Title / Subtitle. |
| `StatusCard` | Displays a work that the user has started reading or watching. | Title / Format / Progress. |
| `FeaturedUniverse` | Highlights a selected fictional universe. | Title / Author / Cover / Genres / Formats / Favourite state. |
| `ReviewCard` | Displays a community review. Spoiler reviews stay hidden behind the warning until revealed. | Review data. |
| `SectionHeading` | Organizes and displays the title and content of each Home section. | Title / Data. |

### 4.2. Universe page

The Universe page displays the information and works belonging to a selected fictional universe.

Its current structure is:

- `UniversePage`
  - Universe validation
    - `ErrorState` (if the universe does not exist)
  - Universe header
    - Universe title
    - Author
  - Format filters
    - `FilterChip` — All
    - `FilterChip` — Books
    - `FilterChip` — Movies
  - Works list
    - `WorkCard`
    - `EmptyState` (if the selected filter returns no results)

The page retrieves the selected universe and its associated works from the local JSON data.

#### Universe page functionality

- Retrieves the selected universe using its ID from the URL.
- Displays an `ErrorState` if the requested universe does not exist.
- Displays the selected universe's title and author.
- Counts the available books and movies.
- Filters works by format.
- Displays the corresponding works.
- Shows an `EmptyState` when no works are available for the selected format.

The `EmptyState` and `ErrorState` components distinguish between two different situations: an existing universe without matching works and a universe that cannot be found.

### 4.3. ProfilePage

The Profile page displays the user's profile and gives access to their favourite universes, recent activity and featured review.

Its current structure is:

- `ProfilePage`
  - Profile actions
    - `ProfileActions`
      - Link to the Notifications page
      - Link to the Settings page (page not implemented yet)
  - Profile header
    - `ProfileHeader`
      - `UserAvatar`
      - Name
      - Username
      - Followers count
  - Favourites
    - `FavouritesSection`
      - Section title
      - `ItemCover` — universe cover with the favourite heart
      - Empty message (if there are no favourite universes)
  - Recent activity
    - `RecentSection`
      - Section title
      - `ItemCover` — work cover with the fidelity tag
      - Empty message (if there is no recent activity)
  - Featured review
    - `FeaturedReviewSection`
      - Section title
      - `ReviewCard` (with spoiler reveal when applicable)
      - Empty message (if the user has no reviews)

#### ProfilePage functionality

- Show profile info, such as username
- Show content stats, such as favourites universes and recent works
- Acces application settings

### 4.4. NotificationsPage

The Notifications page lets the user turn each type of notification on or off.

Its current structure is:

- `NotificationsPage`
  - Page header
    - `PageHeader`
      - Back link to the Profile page
      - Page title
  - Notification options list
    - `ToggleOption` (one per option)
      - Title
      - Description
      - `ToggleSwitch`

### 4.5. LibraryPage

The Library page displays the works saved by the user and lets them filter by status and by fidelity.

Its current structure is:

- `LibraryPage`
  - Page title
  - Works counter
  - Status filters
    - `StatusTabs` — All, Want, In progress, Finished, Paused, Dropped (each tab shows its number of works)
  - Fidelity filter
    - `FidelityToggle`
      - `ToggleSwitch` (when on, shows only original works or works with a fidelity score of 75% or more)
  - Works grid
    - `WorksGrid`
      - `ItemCover` — work cover with the fidelity tag
      - Empty message (if the selected filters return no works)

`LibraryPage` obtains saved entries from `LibraryProvider`. It requests works by their Wikidata IDs through `useWorks`, combines API data with saved status, progress and fidelity through `combinarConBiblioteca`, and uses saved work copies for sources that are not fetched by that hook. Status filtering and fidelity filtering can be applied together. The saved total and per-status counts are calculated independently of the visible filters. The `All` tab is a filter option, not a stored library status.

### 4.6. WorkPage

`WorkPage` is rendered at `/work/:id`. `useWorkDetail` accepts route IDs in the forms `wd-Q…`, `ol-OL…W` and `tvmaze-…`, fetches the corresponding work through `api.js`, and exposes loading, error, not-found and retry states. The page shows available work metadata, a collapsible description, up to three genres, and a library status selector. Selecting a status adds or updates the work; removing it deletes the library entry.

For Wikidata, `idBibliotecaDesdeRuta` removes the `wd-` prefix before querying the library. `buscarEntrada` can identify the entry through another external ID for the same work. Local reviews are matched by resolving the work's Wikidata ID to its local `obras.json` record; works without that local mapping show the no-reviews empty state. The Universe and More information sections currently contain placeholders; Details, Cast and Similar are labels rather than populated tabs.

### 4.7. MyUniversesPage

The My universes page displays the universes saved by the user and links to the Discovery page.

Its current structure is:

- `MyUniversesPage`
  - Discovery banner
    - `DiscoverBanner` (link to the Discovery page)
  - Page title
  - Saved universes counter
  - Saved universes list
    - `UniverseCard` (opens the selected universe page)
    - Empty message (if there are no saved universes)

### 4.7. WorkPage reviews

The Work page shows the community reviews of the work with `ReviewCard`.

- If the user has not marked the work as finished (it is not in the library, or its status is Want, In progress, Paused or Dropped), reviews with spoilers hide their content and show the warning "You haven't finished this work yet. This review contains spoilers." (`hideSpoilers` is `true`).
- If the work is marked as Finished, the spoiler text is shown directly, without the warning (`hideSpoilers` is `false`).
- The status is read with `getWorkEntry` and checked with `obraTerminada` (`src/utils/library.js`).
- While hidden, the spoiler text is not rendered in the page, so it cannot be read in the HTML behind the warning.
- `EmptyState` is shown when the work has no reviews.


## 5. Component hierarchy diagram

```mermaid
flowchart TD
    App --> MainLayout

    MainLayout --> HomePage
    MainLayout --> UniversePage
    MainLayout --> ErrorState
    MainLayout --> BottomNavigation

    HomePage --> Logo
    HomePage --> HomeHero
    HomePage --> SectionHeading

    SectionHeading --> StatusCard
    SectionHeading --> FeaturedUniverse
    SectionHeading --> UniverseCard
    SectionHeading --> ReviewCard

    UniversePage --> FilterChip
    UniversePage --> WorkCard
    UniversePage --> ErrorState
    UniversePage --> EmptyState

    MyUniversesPage --> DiscoverBanner
    MyUniversesPage --> UniverseCard

    UniverseCard --> ChevronRight

    LibraryPage --> FidelityToggle
    LibraryPage --> StatusTabs
    LibraryPage --> WorksGrid

    FidelityToggle --> ToggleSwitch

    WorksGrid --> ItemCover

    ProfilePage --> ProfileActions
    ProfilePage --> ProfileHeader
    ProfilePage --> FavouritesSection
    ProfilePage --> RecentSection
    ProfilePage --> FeaturedReviewSection

    NotificationsPage --> PageHeader
    NotificationsPage --> ToggleOption

    BottomNavigation --> NavigationIcon
```

Note: `UniverseHeader`, `UniverseFilters` and `UniverseWorksList` are logical sections currently implemented directly inside `UniversePage`, not independent React components yet.

---

## 6. Components pending further decomposition

The current implementation is functional, but some page sections still contain code that could be extracted into reusable components.

The following components are planned for future refactoring:

| Planned component | Description | Current implementation |
|---|---|---|
| `UniverseHeader` | Groups the universe title, author, description and cover. | Currently inside `UniversePage`. |
| `UniverseFilters` | Groups the format filters and their counters. | Currently inside `UniversePage`, using `FilterChip`. |
| `UniverseWorksList` | Manages the list of works and renders `WorkCard` components. | Currently inside `UniversePage`. |
| `ProgressBar` | Reusable visual representation of reading or watching progress. | Currently part of `StatusCard`. |
| `ReviewMetadata` | Groups review-related metadata, such as author, rating and date, if required by the final review design. | Not yet extracted. |

These components will be implemented progressively as part of the ongoing component refactoring process.

---

## 7. Notes and implementation considerations

- Components should be reusable whenever the same functionality or visual structure appears in multiple places.
- Components should have a clear and independent responsibility.
- Page components should primarily manage data, state and the composition of other components.
- `SectionHeading` uses a registry to connect data types with their corresponding card components.
- `FilterChip` is reusable and receives its label, active state and click handler through props.
- `WorkCard` receives a work object and its position in the list through props.
- `Loading` displays a loading indicator and accepts an optional configurable message.
- `ErrorState` accepts a configurable title and message, with an optional `onRetry` callback.
- `EmptyState` accepts a configurable title and message.
- `onRetry` should only be provided when an actual retry action is available.
- Error states and empty states represent different situations and should not be used interchangeably.
- Local JSON files provide the data used by Home and UniversePage.
- Loading and retry behaviour will be integrated into pages when asynchronous data retrieval is implemented.
- Component names and responsibilities may evolve as additional functionality is implemented.

**Implementation status:** The current component structure is still evolving. The reusable Loading, ErrorState and EmptyState components have been implemented. Some sections of the pages have not yet been extracted into independent components, as described in Section 6.
