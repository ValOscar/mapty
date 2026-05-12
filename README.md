# Mapty — Map Your Workouts

A browser-based workout tracker that pins your running and cycling sessions to an interactive map. Click anywhere on the map, fill in the workout details, and watch your activity history build up — all persisted in `localStorage`.

![Mapty app screenshot](docs/Mapty-architecture-final.png)

## Features

- Detects your current location via the Geolocation API and centers the map there
- Click any point on the map to log a **Running** or **Cycling** workout
- Running workouts track distance, duration, and cadence → calculates **pace (min/km)**
- Cycling workouts track distance, duration, and elevation gain → calculates **speed (km/h)**
- Each workout renders as a labeled marker popup on the map
- Click a workout in the sidebar to fly the map to that marker
- All workouts persist across page reloads via `localStorage`

## Tech Stack

| Layer    | Technology                                          |
| -------- | --------------------------------------------------- |
| Language | Vanilla JavaScript (ES2021 classes, private fields) |
| Map      | [Leaflet.js](https://leafletjs.com/) v1.7.1         |
| Tiles    | OpenStreetMap HOT                                   |
| Storage  | Browser `localStorage`                              |
| Styling  | Plain CSS with custom properties                    |

## Getting Started

No build step required — just open `index.html` in any modern browser.

```bash
# Clone the repo
git clone <your-repo-url>
cd mapty

# Open directly (macOS)
open index.html

# Or serve with any static server
npx serve .
```

> The app requests **location permission** on load. Allow it to center the map on your position.

## Project Structure

```
mapty/
├── assets/
│   ├── logo.png         # Sidebar logo
│   └── icon.png         # Browser favicon
├── docs/
│   ├── Mapty-architecture-final.png
│   ├── Mapty-architecture-part-1.png
│   └── Mapty-flowchart.png
├── src/
│   ├── script.js        # All application logic (OOP: App, Workout, Running, Cycling)
│   └── style.css        # Styles and Leaflet popup overrides
├── index.html           # App shell
├── .gitignore
└── README.md
```

## How It Works

1. `App` constructor calls the Geolocation API, loads stored workouts, and attaches event listeners
2. A map click opens the form; submitting it creates a `Running` or `Cycling` instance
3. Each workout is rendered in the sidebar list and as a Leaflet marker on the map
4. `_setLocalStorage` serializes the workout array to JSON; `_getLocalStorage` rehydrates it on page load, restoring full class instances

## Resetting Data

Open the browser console and run:

```js
mapty.reset();
```

This clears `localStorage` and reloads the page.

## Credits

Original design and course project by [Jonas Schmedtmann](https://twitter.com/jonasschmedtman). Used for learning and portfolio purposes.
