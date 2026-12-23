# RouteLab — Pathfinding Studio

An interactive, dependency-free environment for exploring shortest paths on weighted grids and custom graphs.

**Live Demo:** [Open RouteLab](https://sourabh2505.github.io/Shortest-Pathfinding-Visualizer/)

**Source Code:** [GitHub Repository](https://github.com/Sourabh2505/Shortest-Pathfinding-Visualizer)

## Explore two workspaces

- **Grid Lab:** inspect without editing, draw walls and choose weighted terrain costs, drag source/target cells, clear terrain or undo/redo edits, inspect distances, and load empty, maze, weighted-detour, random or blocked-target presets.
- **Graph Lab:** define your own weighted edge list (up to 28 vertices and 100 edges), switch directed/undirected edges, choose endpoints, and drag vertices to rearrange their layout. The network editor validates invalid weights, duplicate edges and vertex names.

Both workspaces have live path-cost and operation counters, animated frontier/settled/route states, an open-set inspector, vertex distances and predecessors, algorithm explanations, playback with reverse stepping, timeline scrubbing, and a jump-to-result control. Use Compare to run all three algorithms on the same network and inspect their results without altering the current trace.

## Algorithms

| Algorithm | What it finds | Time | Extra search space |
| --- | --- | --- | --- |
| Dijkstra | Minimum total weight | O((V + E) log V) | O(V) |
| A* | Minimum total weight | O((V + E) log V) with the consistent heuristics used here | O(V) |
| BFS | Minimum number of edges, not necessarily minimum weight | O(V + E) | O(V) |

Dijkstra and A* use adjacency lists and an indexed binary min-heap with decrease-key. A* uses Manhattan distance multiplied by the minimum traversable cell weight in Grid Lab, and a zero heuristic in Graph Lab. BFS uses a FIFO queue. All algorithms accept non-negative weights; graph mode supports zero-weight edges. Grid movement is orthogonal, and moving into a cell incurs its weight. The source costs zero.

Adjacency-list storage is O(V + E). Complexity excludes replay traces, which store per-operation snapshots of distances, predecessors, settled vertices, and the open set. Display snapshots are sorted for presentation only; the actual search uses the indexed heap.

## Run locally

Open `index.html` in a modern browser, or run:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. No npm install or build is required.

## Controls

- **Grid:** choose a painting tool to click or drag; Inspect is the default safe mode; drag source or target to relocate them. Right-click a cell or use the inspector dropdown to inspect distances. Use Undo and Redo to restore terrain edits.
- **Graph:** click Edit network and enter edges as `A B 4` (source, target, weight), one per line. List an isolated vertex on its own line. Apply and select source/target. Drag vertices to rearrange.
- **Playback:** Visualize, Pause, Resume, previous/next, Reset (keeps network), Result, or scrub the timeline. High speeds batch trace frames; manual stepping visits every frame.
- **Keyboard:** Space (play/pause), Left/Right (step), R (reset). Focus grid cells and press Enter to apply a tool.

## Tests

```sh
node --test tests/*.test.js
```

The suite covers heap invariants, weighted and unreachable paths, graph parsing, directed and zero-weight edges, trace accuracy, 200 randomized grid comparisons against independent Bellman–Ford oracles, and simulated DOM control tests.

## Deploy with GitHub Pages

The included workflow tests changes and deploys the static site. GitHub Pages serves the project from the Live Demo link above.

## Reference and attribution

Inspired by the educational grid-pathfinding concept of [cv692001/dijikstras](https://github.com/cv692001/dijikstras/tree/main/src/PathfindingVisualizer). RouteLab is a separate implementation with a new interface and indexed min-heap algorithm; no third-party source files or image assets are redistributed.
