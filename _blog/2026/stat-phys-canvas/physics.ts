/**
 * The functions that the plots draw, in dimensionless units. Each is the formula from the
 * script (or its numerical solution, where the script stops at an integral).
 */

const SQRT_PI = Math.sqrt(Math.PI);

/** Simpson's rule on [a, b] with `n` (even) intervals. */
function simpson(f: (x: number) => number, a: number, b: number, n = 400) {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2);
  return (sum * h) / 3;
}

/** Linear interpolation in a table of increasing `xs`; `undefined` outside of it. */
function interpolate(xs: number[], ys: number[], x: number) {
  if (x < xs[0] || x > xs.at(-1)!) return undefined;
  let i = 1;
  while (xs[i] < x) i++;
  const s = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
  return ys[i - 1] + s * (ys[i] - ys[i - 1]);
}

/** Γ(x) for integers and half-integers, positive or negative (not 0, −1, ...). */
function gamma(x: number): number {
  if (x === 1) return 1;
  if (x === 0.5) return SQRT_PI;
  return x > 1 ? (x - 1) * gamma(x - 1) : gamma(x + 1) / x;
}

// --- Oscillators, two-state system --------------------------------------------------------

/** Mean number of quanta per oscillator, 1 / (e^(1/t) − 1), with t = k_B T / ℏω. */
export const nBar = (t: number) => 1 / Math.expm1(1 / t);

/** x² eˣ / (eˣ − 1)², the heat capacity of one oscillator in units of k_B, x = ℏω / k_B T. */
const oscillatorHeat = (x: number) => {
  const c = (x * x * Math.exp(-x)) / (-Math.expm1(-x)) ** 2;
  return Number.isFinite(c) ? c : 0;
};

/** Heat capacity per oscillator of the Einstein solid in units of k_B, with t = T / θ. */
export const einsteinHeat = (t: number) => oscillatorHeat(1 / t);

/** Heat capacity per two-state atom in units of k_B, with t = k_B T / ε: the Schottky hump. */
export const twoStateHeat = (t: number) => {
  const x = 1 / t;
  const c = (x * x) / (2 * Math.cosh(x / 2)) ** 2;
  return Number.isFinite(c) ? c : 0;
};

/** −ρ ln ρ − (1 − ρ) ln(1 − ρ): two-state entropy per atom, Shannon entropy of a coin. */
export const mixingEntropy = (p: number) =>
  p <= 0 || p >= 1 ? 0 : -p * Math.log(p) - (1 - p) * Math.log(1 - p);

// --- Molecular zipper, paramagnet ---------------------------------------------------------

/**
 * Mean number of open units of a zipper with n units that opens from one end only, with
 * t = k_B T / ε: like an oscillator with the highest level n.
 */
export const zipperOpen = (t: number, n: number) => nBar(t) - (n + 1) * nBar(t / (n + 1));

/** Langevin function coth x − 1/x: mean cos θ of a classical moment, with x = μh / k_B T. */
export const langevin = (x: number) => (Math.abs(x) < 1e-3 ? x / 3 : 1 / Math.tanh(x) - 1 / x);

// --- Debye model --------------------------------------------------------------------------

/** Debye heat capacity in units of 3 N k_B, with t = T / θ_D. */
export const debyeHeat = (t: number) => {
  if (t <= 0) return 0;
  const um = 1 / t;
  // The integrand is e^−u-suppressed beyond u ≈ 60.
  const integral = simpson(u => (u === 0 ? 0 : u * u * oscillatorHeat(u)), 0, Math.min(um, 60));
  return (3 / um ** 3) * integral;
};

/**
 * The Einstein temperature for which Einstein and Debye approach Dulong–Petit alike:
 * 1 − θ_E² / 12T² = 1 − θ_D² / 20T².
 */
export const EINSTEIN_FOR_DEBYE = Math.sqrt(3 / 5);

// --- Rigid rotator ------------------------------------------------------------------------

/**
 * Rotational heat capacity per molecule in units of k_B, with t = T / θ_r and θ_r = ℏ² / 2Ik_B.
 * `weight(l)` multiplies the degeneracy 2l + 1 (nuclear spin states, or 0 for forbidden l).
 */
export function rotorHeat(t: number, weight: (l: number) => number = () => 1) {
  let z = 0;
  let e = 0;
  let e2 = 0;
  for (let l = 0; l * (l + 1) / t < 60 || l < 2; l++) {
    const energy = l * (l + 1);
    const w = weight(l) * (2 * l + 1) * Math.exp(-energy / t);
    z += w;
    e += w * energy;
    e2 += w * energy * energy;
  }
  const mean = e / z;
  return (e2 / z - mean * mean) / (t * t);
}

const even = (l: number) => (l % 2 === 0 ? 1 : 0);
const odd = (l: number) => l % 2;

/** Parahydrogen: nuclear spin singlet, only even l. */
export const paraHeat = (t: number) => rotorHeat(t, even);
/** Orthohydrogen: nuclear spin triplet, only odd l. */
export const orthoHeat = (t: number) => rotorHeat(t, odd);
/** Ortho and para in equilibrium: z_rot = z_para + 3 z_ortho at every temperature. */
export const equilibriumHydrogenHeat = (t: number) => rotorHeat(t, l => (l % 2 ? 3 : 1));
/** "Normal" hydrogen: the 3 : 1 mixture of high temperatures, frozen in. */
export const normalHydrogenHeat = (t: number) => (3 * orthoHeat(t) + paraHeat(t)) / 4;

/** Heat capacity of a diatomic ideal gas per molecule in units of k_B, t = T / θ_r. */
export const diatomicHeat = (t: number, vibration: number) =>
  1.5 + rotorHeat(t) + einsteinHeat(t / vibration);

// --- Black body ---------------------------------------------------------------------------

/** Planck spectrum x³ / (eˣ − 1) with x = ℏω / k_B T. */
export const planck = (x: number) => (x === 0 ? 0 : x ** 3 / Math.expm1(x));

// --- Probability --------------------------------------------------------------------------

/** p_i = N! / (i! (N − i)!) p^i q^(N − i) for i = 0, ..., N, as [i, p_i] pairs. */
export function binomial(n: number, p: number): [number, number][] {
  const points: [number, number][] = [];
  let coefficient = 1;
  for (let i = 0; i <= n; i++) {
    points.push([i, coefficient * p ** i * (1 - p) ** (n - i)]);
    coefficient = (coefficient * (n - i)) / (i + 1);
  }
  return points;
}

export const gauss = (mean: number, variance: number) => (x: number) =>
  Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** A symmetric random walk of ±1 steps, from a fixed seed, so it is the same on every visit. */
export function randomWalk(steps: number, seed: number) {
  // mulberry32
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const x = [0];
  for (let i = 0; i < steps; i++) x.push(x[i] + (random() < 0.5 ? -1 : 1));
  return x;
}

// --- Ideal Fermi fluid --------------------------------------------------------------------

/** f_ν(z) with z = e^η, as 2 / Γ(ν) ∫ y^(2ν−1) / (e^(y²−η) + 1) dy (x = y², no singularity). */
function fermiDirac(nu: number, eta: number) {
  const end = Math.sqrt(Math.max(eta, 0) + 40);
  const integrand = (y: number) => {
    const power = 2 * nu - 1 === 0 ? 1 : y ** (2 * nu - 1);
    const x = y * y - eta;
    return x > 0 ? (power * Math.exp(-x)) / (1 + Math.exp(-x)) : power / (Math.exp(x) + 1);
  };
  return (2 / gamma(nu)) * simpson(integrand, 0, end, 800);
}

/**
 * Heat capacity of the ideal Fermi gas in units of N k_B against t = T / T_F, tabulated
 * over η = μ / k_B T: N fixes t = [4 / (3√π f_3/2)]^(2/3), and
 * C = 15/4 f_5/2 / f_3/2 − 9/4 f_3/2 / f_1/2 (script §5.4, as for bosons in §5.5).
 */
const fermiTable = (() => {
  const ts: number[] = [];
  const cs: number[] = [];
  for (let eta = 80; eta >= -12; eta -= 0.25) {
    const f12 = fermiDirac(0.5, eta);
    const f32 = fermiDirac(1.5, eta);
    const f52 = fermiDirac(2.5, eta);
    ts.push((4 / (3 * SQRT_PI * f32)) ** (2 / 3));
    cs.push((15 / 4) * (f52 / f32) - (9 / 4) * (f32 / f12));
  }
  return { ts, cs };
})();

export const fermiHeat = (t: number) =>
  interpolate(fermiTable.ts, fermiTable.cs, t) ?? (t < 0.05 ? (Math.PI ** 2 / 2) * t : 1.5);

/** Sommerfeld: μ / ε_F = 1 − π²/12 t², with t = k_B T / ε_F. */
export const fermiLevel = (t: number) => 1 - (Math.PI ** 2 / 12) * t * t;

/** Fermi function 1 / (e^((ε − μ) / k_B T) + 1), with x = ε / ε_F, t = k_B T / ε_F. */
export function fermiFunction(x: number, t: number) {
  if (t === 0) return x < 1 ? 1 : 0;
  return 1 / (Math.exp((x - fermiLevel(t)) / t) + 1);
}

// --- Ideal Bose fluid ---------------------------------------------------------------------

/** ζ(s) for s > 1, by Euler–Maclaurin after 20 terms. */
function zetaAbove1(s: number) {
  const n = 20;
  let sum = 0;
  for (let k = 1; k < n; k++) sum += k ** -s;
  return sum + n ** (1 - s) / (s - 1) + n ** -s / 2 + (s * n ** (-s - 1)) / 12
    - (s * (s + 1) * (s + 2) * n ** (-s - 3)) / 720;
}

/** ζ at half-integers: the functional equation for s < 1/2. */
function zetaAtHalfInteger(s: number): number {
  if (s > 1) return zetaAbove1(s);
  if (s === 0.5) return -1.4603545088095868;
  return 2 ** s * Math.PI ** (s - 1) * Math.sin((Math.PI * s) / 2) * gamma(1 - s) * zeta(1 - s);
}

const zetas = new Map<number, number>();

/** `zetaAtHalfInteger`, remembered: `bose` asks for the same few values all the time. */
function zeta(s: number) {
  let value = zetas.get(s);
  if (value === undefined) zetas.set(s, value = zetaAtHalfInteger(s));
  return value;
}

/**
 * Bose function g_ν(z) = Σ z^l / l^ν at z = e^−α. Close to z = 1, where the series
 * converges slowly, Robinson's expansion Γ(1−ν) α^(ν−1) + Σ_k ζ(ν−k) (−α)^k / k!.
 */
function bose(nu: number, alpha: number) {
  if (alpha >= 1) {
    let sum = 0;
    for (let l = 1; alpha * l < 40; l++) sum += Math.exp(-alpha * l) / l ** nu;
    return sum;
  }
  let sum = gamma(1 - nu) * alpha ** (nu - 1);
  let factor = 1;
  for (let k = 0; k < 12; k++) {
    sum += zeta(nu - k) * factor;
    factor *= -alpha / (k + 1);
  }
  return sum;
}

const ZETA_3_2 = zeta(1.5);
const ZETA_5_2 = zeta(2.5);

/** Condensate fraction N_0 / N, with t = T / T_c. */
export const condensateFraction = (t: number) => (t < 1 ? 1 - t ** 1.5 : 0);

/** Heat capacity of the ideal Bose gas in units of N k_B, with t = T / T_c (script §5.5). */
export function boseHeat(t: number) {
  if (t <= 1) return (15 / 4) * (ZETA_5_2 / ZETA_3_2) * t ** 1.5;
  // Above T_c: g_3/2(z) = ζ(3/2) / t^(3/2) fixes z = e^−α; g_3/2 falls as α grows.
  const target = ZETA_3_2 / t ** 1.5;
  let lo = 1e-12;
  let hi = 60;
  for (let i = 0; i < 80; i++) {
    const mid = Math.sqrt(lo * hi);
    if (bose(1.5, mid) > target) lo = mid;
    else hi = mid;
  }
  const alpha = Math.sqrt(lo * hi);
  const g12 = bose(0.5, alpha);
  const g32 = bose(1.5, alpha);
  const g52 = bose(2.5, alpha);
  return (15 / 4) * (g52 / g32) - (9 / 4) * (g32 / g12);
}
