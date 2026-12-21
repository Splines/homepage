/**
 * What the canvas shows and where: the clusters of topic groups, laid out in columns in
 * reading order. The groups themselves live in `groups/`, one file per part of the script.
 */

import { canonical } from "./groups/canonical";
import { microcanonical } from "./groups/microcanonical";
import { probability } from "./groups/probability";
import { quantum } from "./groups/quantum";
import { fittedHeight } from "./groups/slots";
import type { Cluster, Group, Heading, PlannedContent, PlannedGroup } from "./types";

const { einstein, debye, toyModels, molecularGases, blackBody } = canonical;
const { equilibrium, idealGas, twoState, polymer } = microcanonical;
const { grandCanonical, fermi, bose } = quantum;

const ising: PlannedContent = {
  id: "ising",
  title: "Ising model",
  script: "§6",
  teaser: "Phase transitions, mean-field theory",
};

/**
 * The main columns, read left to right and each top to bottom: one cluster per ensemble,
 * after the foundations and before the quantum fluids.
 */
const MAIN: Cluster[][] = [
  [{ id: "foundations", title: "Foundations", groups: [probability, equilibrium] }],
  [{ id: "microcanonical", title: "Microcanonical ensemble", groups: [idealGas, twoState] }],
  [{
    id: "canonical",
    title: "Canonical ensemble",
    groups: [einstein, debye],
    planned: [ising],
  }],
  [
    { id: "grandcanonical", title: "Grandcanonical ensemble", groups: [grandCanonical] },
    { id: "quantum-fluids", title: "Quantum fluids", groups: [fermi, bose] },
  ],
];

/** Right of the main columns, apart: applications the course touched on only briefly. */
const SIDE: Cluster[] = [
  { id: "further", title: "Further topics", groups: [polymer, toyModels, molecularGases, blackBody] },
];

// --- Layout ------------------------------------------------------------------------------

const GROUP_WIDTH = 1480;
const PLANNED_SIZE = { w: 460, h: 220 };
const HEADING_HEIGHT = 170;
/** Between groups, and between the main columns. Twice as much between clusters. */
const GAP = 120;
/** Between the main columns and the side column. */
const SIDE_GAP = 480;

interface Layout {
  headings: Heading[];
  groups: Group[];
  planned: PlannedGroup[];
}

/** Stacks clusters, each a heading followed by its groups, in a column at `x`. */
function stack(clusters: Cluster[], x: number, side = false): Layout {
  const layout: Layout = { headings: [], groups: [], planned: [] };
  let y = 0;

  for (const { id, title, groups, planned = [] } of clusters) {
    if (y > 0) y += GAP;
    layout.headings.push({ id, title, x, y, w: GROUP_WIDTH, side });
    y += HEADING_HEIGHT;

    for (const group of groups) {
      const h = fittedHeight(group);
      layout.groups.push({ ...group, x, y, w: GROUP_WIDTH, h });
      y += h + GAP;
    }
    for (const topic of planned) {
      layout.planned.push({ ...topic, x, y, ...PLANNED_SIZE });
      y += PLANNED_SIZE.h + GAP;
    }
  }
  return layout;
}

const COLUMN_PITCH = GROUP_WIDTH + GAP;
const columns = [
  ...MAIN.map((clusters, i) => stack(clusters, i * COLUMN_PITCH)),
  stack(SIDE, MAIN.length * COLUMN_PITCH - GAP + SIDE_GAP, true),
];

export const HEADINGS = columns.flatMap(c => c.headings);
export const GROUPS = columns.flatMap(c => c.groups);
export const PLANNED = columns.flatMap(c => c.planned);
