/** §3 The canonical ensemble: solids, molecules, radiation. */

import {
  debyeHeat,
  diatomicHeat,
  EINSTEIN_FOR_DEBYE,
  einsteinHeat,
  equilibriumHydrogenHeat,
  langevin,
  nBar,
  normalHydrogenHeat,
  paraHeat,
  planck,
  rotorHeat,
  zipperOpen,
} from "../physics";
import type { GroupContent } from "../types";
import { SLOT } from "./slots";

const einstein: GroupContent = {
  id: "einstein",
  title: "Einstein solid",
  script: "§2.8 Einstein model · §3.3 Non-interacting systems · §3.6 Specific heat of a solid",
  plots: [
    {
      id: "einstein-energy",
      title: "Mean energy",
      ...SLOT.topLeft,
      xMax: 2,
      yMax: 2.5,
      xTicks: [0, 0.5, 1, 1.5, 2],
      yTicks: [0, 0.5, 1, 1.5, 2, 2.5],
      curves: [
        { id: "einstein", f: t => 0.5 + nBar(t), style: "main", legend: "Einstein model" },
        { id: "classical", f: t => t, style: "classical", legend: "classical" },
        { id: "ground", f: () => 0.5, style: "guide", legend: "ground state" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.28, emphasize: "ground", card: "einstein/energy-low" },
        { kind: "curve", curve: "einstein", at: 0.95, card: "einstein/energy-curve" },
        { kind: "limit", from: 1.35, to: 2, emphasize: "classical", card: "einstein/energy-high" },
      ],
    },
    {
      id: "einstein-heat",
      title: "Heat capacity",
      ...SLOT.topRight,
      xMax: 2,
      yMax: 1.2,
      xTicks: [0, 0.5, 1, 1.5, 2],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "einstein", f: einsteinHeat, style: "main", legend: "Einstein model" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.2, card: "einstein/heat-low" },
        { kind: "curve", curve: "einstein", at: 0.62, dy: 30, card: "einstein/heat-curve" },
        { kind: "limit", from: 1.35, to: 2, emphasize: "classical", card: "einstein/heat-high" },
      ],
    },
    {
      id: "einstein-dos",
      title: "Density of states of one oscillator",
      ...SLOT.bottomLeft,
      xMax: 4.4,
      yMax: 1.6,
      xTicks: [0, 1, 2, 3, 4],
      yTicks: [0, 0.5, 1, 1.5],
      curves: [
        { id: "quantized", spikes: [0.5, 1.5, 2.5, 3.5], style: "main", legend: "quantized" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "curve", curve: "classical", at: 3, card: "einstein/dos-classical" },
        { kind: "curve", curve: "quantized", at: 1.5, card: "einstein/dos-quantized" },
      ],
    },
  ],
  notes: [{ ...SLOT.bottomRight, ids: ["einstein/recipe"] }],
};

const debye: GroupContent = {
  id: "debye",
  title: "Debye model",
  script: "§3.6 Specific heat of a solid · §3.7 Black body radiation",
  plots: [
    {
      id: "debye-heat",
      title: "Heat capacity",
      ...SLOT.topLeft,
      xMin: 0.02,
      xMax: 2,
      xLog: true,
      yMin: 0.0005,
      yMax: 2,
      yLog: true,
      xTicks: [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2],
      yTicks: [0.001, 0.01, 0.1, 1],
      curves: [
        { id: "debye", f: debyeHeat, style: "main", legend: "Debye" },
        { id: "einstein", f: t => einsteinHeat(t / EINSTEIN_FOR_DEBYE), style: "alt", legend: "Einstein" },
        { id: "low", f: t => (4 * Math.PI ** 4 / 5) * t ** 3, style: "dashed", legend: "T³ law" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0.02, to: 0.07, emphasize: "low", card: "debye/heat-low" },
        { kind: "curve", curve: "debye", at: 0.3, card: "debye/heat-curve" },
        { kind: "curve", curve: "einstein", at: 0.11, dy: 26, card: "debye/compare" },
        { kind: "limit", from: 0.9, to: 2, emphasize: "classical", card: "debye/heat-high" },
      ],
    },
    {
      id: "debye-dos",
      title: "Density of states",
      ...SLOT.topRight,
      xMax: 1.5,
      yMax: 3.6,
      xTicks: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5],
      yTicks: [0, 1, 2, 3],
      curves: [
        { id: "debye", f: w => (w <= 1 ? 3 * w * w : 0), style: "main", legend: "Debye model" },
        { id: "einstein", spikes: [EINSTEIN_FOR_DEBYE], style: "alt", legend: "Einstein model" },
      ],
      hotspots: [
        { kind: "curve", curve: "debye", at: 0.5, card: "debye/dos" },
        { kind: "curve", curve: "einstein", at: EINSTEIN_FOR_DEBYE, card: "debye/dos-einstein" },
        { kind: "limit", from: 1.02, to: 1.5, card: "debye/cutoff" },
      ],
    },
    {
      id: "debye-dispersion",
      title: "Dispersion of a linear chain",
      ...SLOT.bottomLeft,
      xMax: 1,
      yMax: 1.7,
      xTicks: [0, 0.25, 0.5, 0.75, 1],
      yTicks: [0, 0.5, 1, 1.5],
      curves: [
        { id: "chain", f: q => Math.sin((Math.PI * q) / 2), style: "main", legend: "linear chain" },
        { id: "linear", f: q => (Math.PI / 2) * q, style: "dashed", legend: "linear approximation" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.2, emphasize: "linear", card: "debye/sound" },
        { kind: "curve", curve: "chain", at: 0.62, dy: 28, card: "debye/dispersion" },
        { kind: "limit", from: 0.85, to: 1, card: "debye/zone-edge" },
      ],
    },
  ],
  notes: [{ ...SLOT.bottomRight, ids: ["debye/phonons", "debye/optical"] }],
};

/** Units of the zipper in the plot. */
const ZIPPER = 10;

const toyModels: GroupContent = {
  id: "toy-models",
  title: "Zipper and paramagnet",
  script: "§3.1 Boltzmann distribution · §3.3 Non-interacting systems · Sheets 6 and 10",
  plots: [
    {
      id: "toy-models-zipper",
      title: "Molecular zipper",
      ...SLOT.topLeft,
      xMin: 0.1,
      xMax: 1000,
      xLog: true,
      yMax: 6,
      xTicks: [0.1, 1, 10, 100, 1000],
      yTicks: [0, 1, 2, 3, 4, 5, 6],
      curves: [
        { id: "zipper", f: t => zipperOpen(t, ZIPPER), style: "main", legend: "10 units" },
        { id: "infinite", f: nBar, style: "dashed", legend: "infinitely many" },
        { id: "half", f: () => ZIPPER / 2, style: "guide", legend: "asymptote" },
      ],
      hotspots: [
        { kind: "limit", from: 0.1, to: 0.35, card: "toy-models/zipper-low" },
        { kind: "curve", curve: "zipper", at: 10, dy: 36, card: "toy-models/zipper-curve" },
        { kind: "limit", from: 100, to: 1000, emphasize: "half", card: "toy-models/zipper-high" },
      ],
    },
    {
      id: "toy-models-paramagnet",
      title: "Paramagnet",
      ...SLOT.topRight,
      xMax: 10,
      yMax: 1.2,
      xTicks: [0, 2, 4, 6, 8, 10],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "langevin", f: langevin, style: "main", legend: "classical moments" },
        { id: "linear", f: x => x / 3, style: "dashed", legend: "linear response" },
        { id: "aligned", f: () => 1, style: "guide", legend: "asymptote" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 1, emphasize: "linear", card: "toy-models/paramagnet-weak" },
        { kind: "curve", curve: "langevin", at: 3.5, dy: 28, card: "toy-models/paramagnet-curve" },
        { kind: "limit", from: 7, to: 10, emphasize: "aligned", card: "toy-models/paramagnet-strong" },
      ],
    },
  ],
  notes: [],
};

/** H₂: θ_vib / θ_rot ≈ 6100 K / 87 K. */
const VIBRATION = 70;

const molecularGases: GroupContent = {
  id: "molecular-gases",
  title: "Molecular gases",
  script: "§3.5 Molecular gases",
  plots: [
    {
      id: "molecular-staircase",
      title: "Heat capacity of a diatomic gas",
      ...SLOT.topLeft,
      xMin: 0.1,
      xMax: 1000,
      xLog: true,
      yMax: 4.3,
      xTicks: [0.1, 1, 10, 100, 1000],
      yTicks: [0, 1, 2, 3, 4],
      curves: [{ id: "diatomic", f: t => diatomicHeat(t, VIBRATION), style: "main", legend: "diatomic gas" }],
      hotspots: [
        { kind: "limit", from: 0.1, to: 0.35, card: "molecular-gases/translation" },
        { kind: "limit", from: 3, to: 20, card: "molecular-gases/rotation" },
        { kind: "limit", from: 300, to: 1000, card: "molecular-gases/vibration" },
      ],
    },
    {
      id: "molecular-rotor",
      title: "Rigid rotator",
      ...SLOT.topRight,
      xMax: 3,
      yMax: 1.3,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "rotor", f: t => rotorHeat(t), style: "main", legend: "all levels" },
        { id: "two-levels", f: t => 3 * (2 / t) ** 2 * Math.exp(-2 / t), style: "dashed", legend: "lowest two levels" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.3, emphasize: "two-levels", card: "molecular-gases/rotor-low" },
        { kind: "curve", curve: "rotor", at: 0.81, card: "molecular-gases/rotor-curve" },
        { kind: "limit", from: 2, to: 3, emphasize: "classical", card: "molecular-gases/rotor-high" },
      ],
    },
    {
      id: "molecular-hydrogen",
      title: "Rotations of hydrogen",
      ...SLOT.bottomLeft,
      xMax: 3,
      yMax: 2.3,
      xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
      yTicks: [0, 0.5, 1, 1.5, 2],
      curves: [
        { id: "equilibrium", f: equilibriumHydrogenHeat, style: "main", legend: "equilibrium" },
        { id: "para", f: paraHeat, style: "alt", legend: "para" },
        { id: "normal", f: normalHydrogenHeat, style: "dashed", legend: "3 : 1 mixture" },
      ],
      hotspots: [
        { kind: "curve", curve: "para", at: 2.5, card: "molecular-gases/para" },
        { kind: "curve", curve: "equilibrium", at: 0.9, dy: -10, card: "molecular-gases/equilibrium" },
        { kind: "curve", curve: "normal", at: 1.5, dy: 30, card: "molecular-gases/normal" },
      ],
    },
  ],
  notes: [{ ...SLOT.bottomRight, ids: ["molecular-gases/anharmonic"] }],
};

const blackBody: GroupContent = {
  id: "black-body",
  title: "Black-body radiation",
  script: "§3.7 Black body radiation · §5.3 The photon gas",
  plots: [
    {
      id: "black-body-planck",
      title: "Planck spectrum",
      ...SLOT.topLeft,
      xMax: 10,
      yMax: 1.6,
      xTicks: [0, 2, 4, 6, 8, 10],
      yTicks: [0, 0.5, 1],
      curves: [
        { id: "planck", f: planck, style: "main", legend: "Planck" },
        { id: "wien", f: x => x ** 3 * Math.exp(-x), style: "dashed", legend: "Wien" },
        { id: "classical", f: x => x * x, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.9, emphasize: "classical", card: "black-body/rayleigh-jeans" },
        { kind: "limit", from: 2.55, to: 3.1, card: "black-body/peak" },
        { kind: "curve", curve: "planck", at: 4.6, card: "black-body/planck" },
        { kind: "limit", from: 6.5, to: 10, emphasize: "wien", card: "black-body/wien" },
      ],
    },
  ],
  notes: [{
    ...SLOT.topRight,
    ids: ["black-body/stefan-boltzmann", "black-body/photons", "black-body/pressure"],
  }],
};

export const canonical = { einstein, debye, toyModels, molecularGases, blackBody };
