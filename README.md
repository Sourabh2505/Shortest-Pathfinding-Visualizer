# RouteLab — Shortest Path Finder

An interactive, browser-based weighted-grid visualization of Dijkstra's shortest-path algorithm. Explore how a binary min-heap and adjacency lists work together to determine the cheapest route.

**Live Demo:** [Open RouteLab](https://sourabh2505.github.io/Shortest-Pathfinding-Visualizer/) (available once GitHub Pages deployment is enabled)

**Source Code:** [GitHub Repository](https://github.com/Sourabh2505/Shortest-Pathfinding-Visualizer)

## Features

- Draw walls and weighted cells; move source and target independently.
- Interactive, responsive grid with three sizes and randomly generated terrain.
- Dijkstra using an adjacency list, indexed binary min-heap, and decrease-key operations.
- Animated node settlement, edge relaxation, frontier and shortest-path highlighting.
- Start, pause, resume, replay, previous/next operation, reset and timeline scrubbing.
- Live statistics: settled nodes, relaxation attempts, heap size, path cost and edge count.
- Priority-queue display, highlighted algorithm steps, keyboard shortcuts and light/dark theme.
- Dependency-free HTML, CSS and JavaScript.

## Algorithm

Every traversable cell is a vertex. Its orthogonal neighbors form the adjacency list. Moving into a neighbor costs that cell's non-negative weight; the source begins at distance zero. Walls have no edges. An indexed heap maintains at most one entry per unsettled vertex.

The algorithm extracts the minimum-distance vertex, relaxes its outgoing edges, and decreases heap keys when a better distance is found. Once the target is settled, predecessor links recover the cheapest route. If the queue empties first, the target is unreachable.

| Measure | Complexity |
| --- | --- |
| Search running time | O((V + E) log V) |
| Extra search memory | O(V) |
| Adjacency-list storage | O(V + E) |

Complexities refer to the underlying algorithm without trace generation. Replay mode stores snapshots of distances, settled nodes, and heap entries at each operation; it therefore costs additional memory and time. Heap snapshots are sorted for presentation only, not for queue operations.

## Run locally

Open `index.html` in a modern browser, or serve the repository with:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. No npm install or build is required.

## Controls

Choose Wall, Weight, Erase, Start or Target and click a cell. Drag to paint terrain. Visualize starts the search. Pause to step through operations or scrub the timeline. Reset keeps the terrain; Clear grid removes walls and weights. Keyboard shortcuts: Space (play/pause), Left/Right (step), R (reset).

## Tests

```sh
node --test tests/*.test.js
```

Tests cover heap behavior, weighted detours, unreachable targets, input validation, trace consistency and 100 randomized grids cross-checked against Bellman–Ford.

## Deploy with GitHub Pages

In repository **Settings → Pages**, set **Source** to **GitHub Actions**. The included workflow runs the tests and deploys the static files. After a successful deployment, use the Live Demo link above.

## Reference and attribution

Inspired by the educational grid-pathfinding concept of [cv692001/dijikstras](https://github.com/cv692001/dijikstras/tree/main/src/PathfindingVisualizer). RouteLab is a separate implementation with a new interface and indexed min-heap algorithm; no third-party source files or image assets are redistributed.
