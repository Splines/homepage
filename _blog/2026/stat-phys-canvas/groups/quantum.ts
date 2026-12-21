/** §4 The grandcanonical ensemble and §5 Quantum fluids. */

import { boseHeat, condensateFraction, fermiFunction, fermiHeat, fermiLevel } from "../physics";
import type { GroupContent } from "../types";
import { SLOT } from "./slots";

const grandCanonical: GroupContent = {
  id: "grand-canonical",
  title: "Grandcanonical ensemble",
  script: "§4.1–4.3 Distribution, potential, fluctuations · §4.5 Adsorption · §4.6 Chemical reactions",
  plots: [
    {
      id: "grand-canonical-langmuir",
      title: "Adsorption onto a surface",
      ...SLOT.topLeft,
      xMax: 10,
      yMax: 1.15,
      xTicks: [0, 2, 4, 6, 8, 10],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "langmuir", f: x => x / (1 + x), style: "main", legend: "Langmuir" },
        { id: "linear", f: x => x, style: "dashed", legend: "initial slope" },
        { id: "full", f: () => 1, style: "guide", legend: "all sites" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.8, emphasize: "linear", card: "grand-canonical/low-pressure" },
        { kind: "curve", curve: "langmuir", at: 3.5, dy: 28, card: "grand-canonical/langmuir" },
        { kind: "limit", from: 7, to: 10, emphasize: "full", card: "grand-canonical/saturation" },
      ],
    },
  ],
  notes: [{
    ...SLOT.topRight,
    ids: ["grand-canonical/ensemble", "grand-canonical/mass-action", "grand-canonical/fermi-trap"],
  }],
};

/** k_B T / ε_F of the smeared-out Fermi function. */
const WARM = 0.1;

const fermi: GroupContent = {
  id: "fermi",
  title: "Ideal Fermi fluid",
  script: "§5.1 Fermions versus bosons · §5.2 Occupation numbers · §5.4 The ideal Fermi fluid",
  plots: [
    {
      id: "fermi-occupation",
      title: "Occupation of a state",
      ...SLOT.topLeft,
      xMax: 2,
      yMax: 1.2,
      xTicks: [0, 0.5, 1, 1.5, 2],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "warm", f: x => fermiFunction(x, WARM), style: "main", legend: "T > 0" },
        { id: "cold", f: x => fermiFunction(x, 0), style: "dashed", legend: "T = 0" },
        {
          id: "boltzmann",
          f: x => Math.exp((fermiLevel(WARM) - x) / WARM),
          style: "classical",
          legend: "classical",
        },
      ],
      hotspots: [
        { kind: "curve", curve: "cold", at: 0.45, card: "fermi/sea" },
        { kind: "limit", from: 0.86, to: 1.14, card: "fermi/edge" },
        { kind: "limit", from: 1.4, to: 2, emphasize: "boltzmann", card: "fermi/tail" },
      ],
    },
    {
      id: "fermi-heat",
      title: "Heat capacity",
      ...SLOT.topRight,
      xMax: 3,
      yMax: 1.8,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.5, 1, 1.5],
      curves: [
        { id: "fermi", f: fermiHeat, style: "main", legend: "Fermi gas" },
        { id: "sommerfeld", f: t => (Math.PI ** 2 / 2) * t, style: "dashed", legend: "low-temperature expansion" },
        { id: "classical", f: () => 1.5, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.15, emphasize: "sommerfeld", card: "fermi/heat-low" },
        { kind: "curve", curve: "fermi", at: 0.8, dy: 30, card: "fermi/heat-curve" },
        { kind: "limit", from: 2.2, to: 3, emphasize: "classical", card: "fermi/heat-high" },
      ],
    },
  ],
  notes: [
    { ...SLOT.bottomLeft, ids: ["fermi/counting", "fermi/occupation-numbers"] },
    { ...SLOT.bottomRight, ids: ["fermi/pressure", "fermi/holes"] },
  ],
};

const bose: GroupContent = {
  id: "bose",
  title: "Ideal Bose fluid",
  script: "§5.5 The ideal Bose fluid · §5.6 Classical limit",
  plots: [
    {
      id: "bose-condensate",
      title: "Bose–Einstein condensation",
      ...SLOT.topLeft,
      xMax: 1.6,
      yMax: 1.2,
      xTicks: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "condensate", f: condensateFraction, style: "main", legend: "ground state" },
        { id: "excited", f: t => 1 - condensateFraction(t), style: "alt", legend: "excited states" },
      ],
      hotspots: [
        { kind: "curve", curve: "condensate", at: 0.45, card: "bose/condensate" },
        { kind: "limit", from: 0.94, to: 1.06, card: "bose/critical" },
        { kind: "limit", from: 1.15, to: 1.6, emphasize: "excited", card: "bose/above" },
      ],
    },
    {
      id: "bose-heat",
      title: "Heat capacity",
      ...SLOT.topRight,
      xMax: 3,
      yMax: 2.3,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.5, 1, 1.5, 2],
      curves: [
        { id: "bose", f: boseHeat, style: "main", legend: "Bose gas" },
        { id: "classical", f: () => 1.5, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.45, card: "bose/heat-low" },
        { kind: "limit", from: 0.94, to: 1.06, card: "bose/cusp" },
        { kind: "limit", from: 2.2, to: 3, emphasize: "classical", card: "bose/heat-high" },
      ],
    },
  ],
  notes: [
    { ...SLOT.bottomLeft, ids: ["bose/trap"] },
    { ...SLOT.bottomRight, ids: ["bose/classical-limit"] },
  ],
};

export const quantum = { grandCanonical, fermi, bose };
