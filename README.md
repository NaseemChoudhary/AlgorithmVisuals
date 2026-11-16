# Algorithm Visuals

An interactive home for learning algorithms through step-by-step visualizations. The landing page is an algorithm library: choose an available algorithm to open its visualizer. The library is designed to grow as more visualizations are added.

## Available algorithms

- **Knuth-Morris-Pratt (KMP) string matching** — explore pattern matching, the LPS table, and how KMP avoids repeated comparisons. The visualizer also includes a naive matching demonstration for comparison.

Only KMP is currently available as a complete visualization. The naive matcher is part of the KMP learning experience, not a separate library entry.

## Getting started

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The first page lists available algorithms; select **Knuth-Morris-Pratt (KMP)** to open its interactive visualizer. Its content is organized into **Overview**, **Visualize**, **Compare**, and **Playground** tabs. Use **All algorithms** to return to the library.

## Scripts

- `npm run dev` — start the development server.
- `npm run build` — create a production build in `dist/`.
- `npm run preview` — preview the production build locally.
- `npm run lint` — run ESLint.

## Adding an algorithm

The KMP page and its sections are kept together in `src/components/KMPPage.jsx`; its algorithm stepper logic and styling remain in separate hook and CSS files. Add a catalog entry in `src/components/AlgorithmCatalog.jsx` and connect its ID to the matching page in `src/App.jsx`. Keep the library limited to algorithms that have an implemented visualizer; update this README's **Available algorithms** list when one is ready.