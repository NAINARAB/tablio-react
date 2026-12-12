# Pukal Grid · React + Vite documentation playground

The maintained documentation app now lives in `../table_component/docs/`, alongside the npm package. Use that copy for new examples, tests, builds, and release work. This original workspace copy is retained for reference.

A standalone React 19 + TypeScript + Vite app that consumes the **actual local `pukal-grid` package** at `../table_component`. The documentation structure is inspired by [Material React Table](https://www.material-react-table.com/): navigation, focused examples, live previews, source code, and prop references.

## Run locally

Requires Node 20.19+ or 22.12+ and the sibling library folder.

```sh
cd test_component_with_vite
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173`). In Windows PowerShell, use `npm.cmd` instead of `npm` if execution policy blocks `npm.ps1`.

```text
table_component/                 workspace
├── table_component/             local grid library
└── test_component_with_vite/     this documentation app
```

`package.json` uses `"pukal-grid": "file:../table_component"`. Vite deduplicates React and React DOM so the linked library and app use the same runtime. It allows the sibling package as source and excludes it from dependency prebundling. The library is native ESM and needs no build step. Restart Vite with `npm run dev -- --force` if a package export changes.

To test a release artifact instead, run `npm pack` in the library folder and `npm install ../table_component/pukal-grid-0.2.0-alpha.1.tgz` here. Reinstall the local folder dependency to resume source development. Do not assume this alpha is available from the public registry.

## Pages

| Route (after `#`) | What it demonstrates |
| --- | --- |
| `/` | Overview and live introductory grid |
| `/getting-started` | Local setup, installation, first grid, and testing |
| `/examples/models` | Tree data, client pivoting and safe formulas |
| `/examples/controls` | Native filters, selection, page sizes, density, fullscreen and themes |
| `/examples/history` | Typed editing, validation, undo/redo and transactions |
| `/examples/details` | Virtual detail panels and row actions |
| `/examples/state` | Save/restore view state and column autosizing |
| `/examples/basic` | Sorting, pagination, and column menu |
| `/examples/filtering` | Global search, department and status filters, empty state |
| `/examples/selection` | Controlled selection across pages and CSV download |
| `/examples/editing` | Role/salary editing, parsing, validation, paste, reset |
| `/examples/columns` | Column visibility, pinning, resizing, reordering, state inspection |
| `/examples/grouping` | Department groups, expansion, and salary sums |
| `/examples/custom-cells` | Avatars, status badges, progress, and package sparklines |
| `/examples/virtualization` | 1,000–100,000 rows and imperative scrolling |
| `/examples/remote` | Simulated asynchronous API, block cache, cancellation, remote sorting |
| `/api` | Practical props, entry points, keyboard controls, alpha limitations |

The app includes 14 live examples. Hash routing supports direct links and refreshes on a static host without rewrite rules. Navigation includes a mobile menu and a searchable dialog (`Ctrl/Cmd + K`). Every example has Preview / View code, copyable syntax-highlighted TypeScript, shared columns and data tabs, and a reset action. Code is imported with Vite `?raw` directly from the running examples; there are no separately maintained example snippets.

Data is deterministic and fictional. Editing and selection are in-memory only. The remote example simulates transport in the browser; no backend is required or claimed. Styling for avatars, statuses, and documentation lives in `src/styles.css`; the package's own stylesheet is also imported.

## Checks

```sh
npm test                 # Vitest + Testing Library integration checks
npm run test:watch       # Watch mode
npm run typecheck       # Strict TypeScript
npm run build           # TypeScript + production build to dist/
npm run preview         # Serve the production build
npm run test:e2e        # Playwright: desktop + mobile browser checks
```

Vitest checks the real package, not a mocked grid: sorting, pagination, combined filters, no-results state, selection across pages, CSV content, edit validation and persistence, grouping, column controls, virtual DOM bounds, remote sorting, and source copy.

Playwright uses installed **Microsoft Edge** in headless mode by default. It starts its own Vite server on port 4173 and stops that server on completion. Tests cover all example routes, documentation search, source switching, filtering, editing, CSV download, scrolling 100,000 rows, mobile navigation and page overflow, and unknown URLs. Screenshots and failure traces are written to ignored `test-results/`.

To use bundled Chromium on a machine without Edge:

```sh
npx playwright install chromium
```

Then set `PLAYWRIGHT_BROWSER=chromium` before `npm run test:e2e`. For PowerShell:

```powershell
$env:PLAYWRIGHT_BROWSER = 'chromium'
npm.cmd run test:e2e
```

For macOS/Linux:

```sh
PLAYWRIGHT_BROWSER=chromium npm run test:e2e
```

## Extend the documentation

1. Add a focused component in `src/examples/` using imports from `pukal-grid`.
2. Add its component and `?raw` source import to `src/examples/registry.ts`.
3. Register its title, explanation, instructions, and key props. Navigation is generated from this registry.
4. Add a relevant behavior test and include the page in the browser smoke routes.

The package remains an alpha; this app is a consumer test harness and documentation starter, not a guarantee of full browser or accessibility conformance. Google Fonts is optional: system fonts are used if it cannot load. All grid demos work without external services.

References: [Material React Table documentation](https://www.material-react-table.com/), [Vite dependency deduplication](https://vite.dev/config/shared-options#resolve-dedupe), and the local package's README and TypeScript declarations.
