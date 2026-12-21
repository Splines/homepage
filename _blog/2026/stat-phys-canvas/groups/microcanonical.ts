/** §2 The microcanonical ensemble, with the canonical view on the same systems. */

import { mixingEntropy, twoStateHeat } from "../physics";
import type { GroupContent } from "../types";
import { SLOT } from "./slots";

/** Ω_1 Ω_2 ∝ E_1^(3N/4) E_2^(3N/4) for two ideal gases of N/2 atoms, relative to its maximum. */
const sharing = (n: number) => (x: number) => (4 * x * (1 - x)) ** ((3 * n) / 4);

const equilibrium: GroupContent = {
  id: "equilibrium",
  title: "Equilibrium",
  script: "§2.4 Fundamental postulate · §2.5 Equilibrium conditions · §2.11 Statistical deviation · §3.1 Boltzmann distribution · §3.4 Equipartition",
  plots: [
    {
      id: "equilibrium-sharing",
      title: "Two gases share an energy E",
      ...SLOT.topLeft,
      xMax: 1,
      yMax: 1.15,
      xTicks: [0, 0.25, 0.5, 0.75, 1],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "n100", f: sharing(100), style: "main", legend: "N = 100" },
        { id: "n1000", f: sharing(1000), style: "alt", legend: "N = 1000" },
        { id: "n10", f: sharing(10), style: "dashed", legend: "N = 10" },
      ],
      hotspots: [
        { kind: "curve", curve: "n100", at: 0.6, dy: -10, card: "equilibrium/sharing" },
        { kind: "limit", from: 0.47, to: 0.53, emphasize: "n1000", card: "equilibrium/width" },
      ],
    },
  ],
  notes: [{
    ...SLOT.topRight,
    ids: ["equilibrium/postulate", "equilibrium/boltzmann", "equilibrium/equipartition"],
  }],
};

const idealGas: GroupContent = {
  id: "ideal-gas",
  title: "Ideal gas",
  script: "§2.6 Equations of state · §3.3 Non-interacting systems · §4.4 Ideal gas · §4.6 Mixtures",
  plots: [
    {
      id: "ideal-gas-maxwell",
      title: "Maxwell distribution of speeds",
      ...SLOT.topLeft,
      xMax: 4,
      yMax: 0.7,
      xTicks: [0, 1, 2, 3, 4],
      yTicks: [0, 0.2, 0.4, 0.6],
      curves: [
        {
          id: "maxwell",
          f: u => Math.sqrt(2 / Math.PI) * u * u * Math.exp(-u * u / 2),
          style: "main",
          legend: "Maxwell",
        },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.45, card: "ideal-gas/maxwell-slow" },
        { kind: "limit", from: 1.3, to: 1.53, card: "ideal-gas/maxwell-peak" },
        { kind: "curve", curve: "maxwell", at: 2.6, card: "ideal-gas/maxwell" },
      ],
    },
  ],
  notes: [{ ...SLOT.topRight, ids: ["ideal-gas/states", "ideal-gas/gibbs"] }],
};

const twoState: GroupContent = {
  id: "two-state",
  title: "Two-state system",
  script: "§2.7 Two-state system · §3.3 Non-interacting systems",
  plots: [
    {
      id: "two-state-energy",
      title: "Mean energy",
      ...SLOT.topLeft,
      xMax: 3,
      yMax: 0.6,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
      curves: [
        { id: "two-state", f: t => 1 / (Math.exp(1 / t) + 1), style: "main", legend: "two-state" },
        { id: "half", f: () => 0.5, style: "guide", legend: "asymptote" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.2, card: "two-state/energy-low" },
        { kind: "curve", curve: "two-state", at: 0.8, card: "two-state/energy-curve" },
        { kind: "limit", from: 2, to: 3, emphasize: "half", card: "two-state/energy-high" },
      ],
    },
    {
      id: "two-state-heat",
      title: "Heat capacity",
      ...SLOT.topRight,
      xMax: 3,
      yMax: 0.5,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5],
      curves: [{ id: "two-state", f: twoStateHeat, style: "main", legend: "two-state" }],
      hotspots: [
        { kind: "limit", from: 0, to: 0.16, card: "two-state/heat-low" },
        { kind: "curve", curve: "two-state", at: 0.8, card: "two-state/heat-peak" },
        { kind: "limit", from: 1.6, to: 3, card: "two-state/heat-high" },
      ],
    },
    {
      id: "two-state-entropy",
      title: "Entropy",
      ...SLOT.bottomLeft,
      xMax: 1,
      yMax: 0.8,
      xTicks: [0, 0.25, 0.5, 0.75, 1],
      yTicks: [0, 0.2, 0.4, 0.6, 0.8],
      curves: [{ id: "two-state", f: mixingEntropy, style: "main", legend: "two-state" }],
      hotspots: [
        { kind: "curve", curve: "two-state", at: 0.2, card: "two-state/entropy" },
        { kind: "limit", from: 0.56, to: 1, card: "two-state/negative-temperature" },
      ],
    },
  ],
  notes: [{ ...SLOT.bottomRight, ids: ["two-state/pressure", "two-state/lattice"] }],
};

const polymer: GroupContent = {
  id: "polymer",
  title: "Entropic elasticity",
  script: "§2.10 Entropic elasticity of polymers · §3.3 Non-interacting systems",
  plots: [
    {
      id: "polymer-extension",
      title: "Pulling on a polymer",
      ...SLOT.topLeft,
      xMax: 4,
      yMax: 1.2,
      xTicks: [0, 1, 2, 3, 4],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "chain", f: Math.tanh, style: "main", legend: "1D chain" },
        { id: "linear", f: x => x, style: "dashed", legend: "linear response" },
        { id: "contour", f: () => 1, style: "guide", legend: "contour length" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.45, emphasize: "linear", card: "polymer/spring" },
        { kind: "curve", curve: "chain", at: 1.5, dy: 28, card: "polymer/curve" },
        { kind: "limit", from: 2.8, to: 4, emphasize: "contour", card: "polymer/stretched" },
      ],
    },
  ],
  notes: [{ ...SLOT.topRight, ids: ["polymer/entropy", "polymer/bundle"] }],
};

export const microcanonical = { equilibrium, idealGas, twoState, polymer };
