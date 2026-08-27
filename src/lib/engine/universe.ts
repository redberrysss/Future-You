import type { Archetype, Future, Universe, UniverseEdge, UniverseNode } from "../types";
import { ARCHETYPE_META } from "./content";
import { seededHash } from "../utils";

const RING_RADIUS = 320;
const BRANCH_RADIUS = 210;

/**
 * Builds the Future Universe as a deterministic constellation:
 * CURRENT YOU at the center, root futures on a ring around it,
 * branches radiating outward from their parents.
 */
export function buildUniverse(futures: Future[]): Universe {
  const nodes: UniverseNode[] = [];
  const edges: UniverseEdge[] = [];

  nodes.push({
    id: "current",
    kind: "current",
    label: "Current You",
    sublabel: "Where it starts",
    year: new Date().getFullYear(),
    x: 0,
    y: 0,
    color: "#e4e9f4",
  });

  const roots = futures.filter((f) => !f.branch);
  const branches = futures.filter((f) => f.branch);
  const seedBase = "future-universe";

  // ring angle offset so engineering/design puts 'The Engineer' at top-left and
  // spreads the rest evenly around, with a deterministic jitter
  const ringOrder: Archetype[] = [
    "entrepreneur",
    "creator",
    "stable",
    "researcher",
    "engineer",
    "unexpected",
  ];

  const sortedRoots = [...roots].sort((a, b) => {
    const ia = ringOrder.indexOf(a.archetype);
    const ib = ringOrder.indexOf(b.archetype);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  sortedRoots.forEach((f, i) => {
    const count = sortedRoots.length;
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const jitter = ((seededHash(seedBase + f.id) % 24) - 12) * (Math.PI / 180);
    const r = RING_RADIUS + ((seededHash(seedBase + f.id + "r") % 30) - 15);
    const a = angle + jitter;
    nodes.push(rootNode(f, Math.cos(a) * r, Math.sin(a) * r));
    edges.push({
      id: `edge-current-${f.id}`,
      from: "current",
      to: f.id,
      year: new Date().getFullYear() + 1,
      kind: "primary",
    });
  });

  // branches: radiate from parent
  for (const f of branches) {
    const parent = f.branch?.parentId;
    if (!parent) continue;
    const parentNode = nodes.find((n) => n.id === parent);
    if (!parentNode) continue;
    const angleSeed = seededHash(f.id);
    const angle = (angleSeed % 360) * (Math.PI / 180);
    const r = BRANCH_RADIUS + (angleSeed % 60);
    const x = parentNode.x + Math.cos(angle) * r;
    const y = parentNode.y + Math.sin(angle) * r;
    nodes.push({
      id: f.id,
      kind: f.whatIf ? "whatif" : "branch",
      label: f.title.replace("The ", "").toUpperCase(),
      sublabel: f.branch?.decisionLabel ?? f.subtitle,
      year: f.branch?.year ?? f.eraYear,
      x,
      y,
      futureId: f.id,
      parentId: parent,
      color: f.color,
      archetype: f.archetype,
    });
    edges.push({
      id: `edge-${parent}-${f.id}`,
      from: parent,
      to: f.id,
      year: f.branch?.year ?? f.eraYear,
      label: f.branch?.decisionLabel,
      kind: "branch",
    });
  }
  return { nodes, edges };
}

function rootNode(f: Future, x: number, y: number): UniverseNode {
  const meta = ARCHETYPE_META[f.archetype];
  const sub = meta.epithet;
  return {
    id: f.id,
    kind: "future",
    label: f.title.toUpperCase().replace("THE ", "THE "),
    sublabel: sub,
    year: f.eraYear,
    x,
    y,
    futureId: f.id,
    color: f.color,
    archetype: f.archetype,
  };
}