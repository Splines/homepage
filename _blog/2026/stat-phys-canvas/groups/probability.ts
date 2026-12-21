/** §1 Introduction to probability theory. */

import { binomial, gauss, randomWalk } from "../physics";
import type { GroupContent } from "../types";
import { SLOT } from "./slots";

const N = 20;
const P = 0.3;

const walk = randomWalk(400, 152);

export const probability: GroupContent = {
  id: "probability",
  title: "Probability",
  script: "§1.7 Average and variance · §1.8–1.10 Binomial, Gauss, Poisson · §1.11 Random walks · §1.14–1.15 Information entropy, mutual information",
  plots: [
    {
      id: "probability-binomial",
      title: "Binomial and Gauss",
      ...SLOT.topLeft,
      xMax: N,
      yMax: 0.22,
      xTicks: [0, 5, 10, 15, 20],
      yTicks: [0, 0.05, 0.1, 0.15, 0.2],
      curves: [
        { id: "binomial", stems: binomial(N, P), style: "main", legend: "binomial" },
        { id: "gauss", f: gauss(N * P, N * P * (1 - P)), style: "dashed", legend: "Gauss" },
      ],
      hotspots: [
        { kind: "curve", curve: "binomial", at: 3, card: "probability/binomial" },
        { kind: "curve", curve: "gauss", at: 10, card: "probability/gauss" },
      ],
    },
    {
      id: "probability-walk",
      title: "Random walk",
      ...SLOT.topRight,
      xMax: 400,
      yMin: -40,
      yMax: 40,
      xTicks: [0, 100, 200, 300, 400],
      yTicks: [-40, -20, 0, 20, 40],
      curves: [
        { id: "walk", f: t => walk[Math.round(t)], style: "main", legend: "one walk" },
        { id: "spread", f: Math.sqrt, style: "dashed", legend: "spread of many walks" },
        { id: "spread-below", f: t => -Math.sqrt(t), style: "dashed", legend: "" },
      ],
      hotspots: [
        { kind: "curve", curve: "walk", at: 240, dy: -30, card: "probability/walk" },
        { kind: "curve", curve: "spread-below", at: 300, dy: 26, card: "probability/diffusion" },
      ],
    },
  ],
  notes: [
    {
      ...SLOT.bottomLeft,
      ids: [
        "probability/poisson",
        "probability/bayes",
        "probability/characteristic-function",
        "probability/clt",
      ],
    },
    {
      ...SLOT.bottomRight,
      ids: ["probability/fokker-planck", "probability/entropy", "probability/mutual-information"],
    },
  ],
};
