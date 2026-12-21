---
layout: canvas
draft: true
permalink: /blog/drafts/011673fdd342
title: "Statistical Physics Canvas"
katex:
  enabled: true
  macros:
    \dv: '\frac{\mathrm{d}#1}{\mathrm{d}#2}'
    \pdv: '\frac{\partial #1}{\partial #2}'
custom_css: /blog/2026/stat-phys-canvas/stat-phys-canvas.css
vite_entrypoint: main.ts
description: >
  An interactive canvas of statistical physics to get the big picture, but also drill down into the derivations.
excerpt: >
  An interactive canvas of statistical physics to get the big picture, but also drill down into the derivations.
---

<!--
  Words for the canvas (see SPECS.md). main.ts moves .spc-intro and [data-note] onto the
  canvas and uses [data-card] as templates for the side panel. In a card, "#### Question",
  "#### Hint", "#### Answer" and "#### Links" split the content into steps. The paragraph
  marked {: .spc-pill-label} is the text of the card's pill on the plot.
-->

<div class="spc-intro" markdown="1">

# Statistical Physics Canvas

Can I explain every curve and every limit from Prof. Ulrich Schwarz's [statistical physics lecture](https://www.thphys.uni-heidelberg.de/~biophys/PDF/Skripte/StatPhys.pdf), and derive it from first principles?
{: .spc-lead}

As a teenager, I dreamt of laying out all of maths and physics as a graph to see the connections and make learning easier. Little did I know how vast these fields are! I started some drawings in Photoshop but soon gave up. The urge to understand things from first principles later led me to study computer science and physics. Yet with the pace of lectures and a full schedule, I often have to accept that there is no time to go deep into every derivation.

Fast-forward to 2026, where we have powerful LLMs at our fingertips. They bring all kinds of social problems, but also a lot of potential. When programming, I usually still _look_ at generated code, but this project is "vibe-coded": I only look at the resulting canvas to shape my next prompts. I am still skeptical of this approach, and the code is probably messy, but let's be pragmatic and focus on the content. If this playground helps me, or maybe even others, to understand statistical physics better, it has served its purpose.

While I love understanding every single step, the horizontal view matters too. This canvas tries to offer both: it shows many plots from the lecture to give the big picture, and lets you drill down into its parts to derive important formulas from first principles. Not every algebraic step is shown, only the key ones; the goal is to understand them and fill in the details yourself. Hints help if you get stuck, and links point to the relevant sections of the lecture script.

<div class="spc-progress"></div>

**Getting around.**

- **Pan:** drag the background, or hold <kbd>Space</kbd> and drag anywhere
- **Zoom:** <kbd>Ctrl</kbd> or <kbd>Alt</kbd> + wheel, pinch, or hold <kbd>Ctrl</kbd>+<kbd>Space</kbd> and drag left/right
- <kbd>F</kbd> or <kbd>Ctrl</kbd>+<kbd>0</kbd> shows everything, <kbd>Esc</kbd> closes a panel
{: .spc-controls .spc-controls-mouse}

- **Pan:** drag with one finger
- **Zoom:** pinch with two fingers
- **Overview** in the toolbar shows everything, tap the background to close a panel
{: .spc-controls .spc-controls-touch}

</div>

<!-- Axis labels of the plots in topics.ts, by plot id. -->

<div class="spc-axis-labels" data-plot="einstein-energy" markdown="1">

$E / N \hbar \omega$
{: .spc-y-label}

$k_B T / \hbar \omega$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="einstein-heat" markdown="1">

$C / N k_B$
{: .spc-y-label}

$T / \theta$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="einstein-dos" markdown="1">

$g(E) \cdot \hbar \omega$
{: .spc-y-label}

$E / \hbar \omega$
{: .spc-x-label}

</div>

<div class="spc-note" data-note="einstein/recipe" data-open="einstein/recipe" markdown="1">

### The canonical recipe

All three plots come out of the same pipeline. Can you fill in every arrow?

energy levels $\epsilon_n$ → $z$ → $Z$ → $F$, $E$ → $C$
{: .spc-recipe}

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-card" data-card="einstein/recipe" markdown="1">

### The canonical recipe

Script: §3.1 Boltzmann distribution · §3.2 Free energy · §3.3 Non-interacting systems
{: .spc-script}

#### Question

Given the energy levels $\epsilon_n$ of one element, how do you get to the heat capacity $C$ of $N$ of them? Write down the chain of formulas.

#### Hint

Start with the single-particle partition function $z$, and remember which derivative of $\ln Z$ gives the mean energy.

#### Answer

$$
z = \sum_n e^{-\beta \epsilon_n}
\;\to\; Z = z^N
\;\to\; F = -k_B T \ln Z, \quad E = -\pdv{\ln Z}{\beta}
\;\to\; C = \pdv{E}{T}
$$

with $\beta = 1 / k_B T$.

#### Question

Why may we write $Z = z^N$ here? When would that be wrong?

#### Hint

Two assumptions hide in $Z = z^N$: one about the energy, one about the particles.

#### Answer

The energy is a sum over **independent** elements, so the Boltzmann factor and the sum over microstates factorize. And the oscillators sit at fixed lattice sites, so they are **distinguishable**: every product of single states is a different microstate. For indistinguishable particles like in the ideal gas, we overcount by $N!$ and need $Z = z^N / N!$ (§3.3 Non-interacting systems, example ideal gas).

#### Links

- The $1 / N!$ is the start of the [Ideal gas](#spc:group/ideal-gas).
- The same recipe with only two levels gives the [Two-state system](#spc:group/two-state).

</div>

<div class="spc-card" data-card="einstein/energy-curve" markdown="1">

$E(T)$
{: .spc-pill-label}

### Mean energy $E(T)$

Script: §3.3 Non-interacting systems (canonical) · §2.8 Einstein model (microcanonical)
{: .spc-script}

#### Question

Write down the mean energy $E(T)$ of $N$ quantum harmonic oscillators of frequency $\omega$.

#### Hint

It is the zero-point energy plus $\hbar \omega$ times the mean number of quanta per oscillator. That number is the same as for photons in Planck's law.

#### Answer

$$
E = N \hbar \omega \left( \frac{1}{2} + \frac{1}{e^{\beta \hbar \omega} - 1} \right),
\qquad \beta = \frac{1}{k_B T}
$$

The second term contains the Bose–Einstein (Planck) occupation $\bar{n} = 1 / (e^{\beta \hbar \omega} - 1)$.

#### Question

Derive it in the canonical ensemble.

#### Hint

The oscillators are independent and distinguishable, so $Z = z^N$. Start with $z$ for a single oscillator with levels $\epsilon_n = \hbar \omega (n + \frac{1}{2})$.

#### Hint

$z$ is a geometric series in $q = e^{-\beta \hbar \omega}$, which converges since $0 < q < 1$.

#### Answer

$$
z = \sum_{n = 0}^\infty e^{-\beta \hbar \omega (n + 1/2)}
  = \frac{e^{-\beta \hbar \omega / 2}}{1 - e^{-\beta \hbar \omega}}
$$

Then $E = -N \partial_\beta \ln z = N \hbar \omega \left[ \frac{1}{2} + \frac{e^{-\beta \hbar \omega}}{1 - e^{-\beta \hbar \omega}} \right]$, and expanding the fraction with $e^{\beta \hbar \omega}$ gives the result.

#### Question

Can you also get it in the microcanonical ensemble? How many ways are there to distribute $Q$ quanta over $N$ oscillators?

#### Hint

Marbles and match sticks: put $Q$ marbles and $N - 1$ sticks in a row.

#### Hint

With $\Omega(E)$, go via $S = k_B \ln \Omega$ and $1 / T = \partial S / \partial E$.

#### Answer

$\Omega = \frac{(Q + N - 1)!}{Q! \, (N - 1)!} \approx \frac{(Q + N)!}{Q! \, N!}$ with $Q = E / \hbar \omega - N / 2$. Stirling gives $S(E)$, and

$$
\frac{1}{T} = \pdv{S}{E} = \frac{k_B}{\hbar \omega} \ln \frac{e + \frac{1}{2}}{e - \frac{1}{2}},
\qquad e = \frac{E}{N \hbar \omega}
$$

Solving for $e$ gives the same $E(T)$: for large $N$, the ensembles agree (§2.8 Einstein model for specific heat of a solid).

#### Links

- Einstein took the quantization from Planck's oscillators: [Black-body radiation](#spc:group/black-body).
- The derivation in full detail is in my post [How Einstein quantized the solid](/blog/drafts/8ab6f615d8b3).

</div>

<div class="spc-card" data-card="einstein/energy-low" markdown="1">

$T \to 0$
{: .spc-pill-label}

### Zero-point energy ($T \to 0$)

Script: §3.3 Non-interacting systems · §2.8 Einstein model
{: .spc-script}

#### Question

What is the mean energy $E$ for $T \to 0$?

#### Answer

$$
E \to \frac{N \hbar \omega}{2}
$$

Every oscillator sits in its ground state $n = 0$.

#### Question

Why is this not zero? And how quickly does $E$ approach it?

#### Hint

What is the ground-state energy of a quantum harmonic oscillator, and why can't it be zero?

#### Hint

For $\beta \hbar \omega \gg 1$, what is $1 / (e^{\beta \hbar \omega} - 1)$ approximately?

#### Answer

The ground state has $\epsilon_0 = \hbar \omega / 2$: by the uncertainty principle, $x$ and $p$ can't both be zero. The approach is exponential,

$$
E - \frac{N \hbar \omega}{2} \approx N \hbar \omega \, e^{-\hbar \omega / k_B T}
$$

since the first quantum costs $\hbar \omega$ and comes with the Boltzmann factor $e^{-\beta \hbar \omega}$.

#### Question

Does the zero-point energy show up in the heat capacity?

#### Answer

No. It is a constant offset, which drops out of $C = \partial E / \partial T$.

</div>

<div class="spc-card" data-card="einstein/energy-high" markdown="1">

$T \to \infty$
{: .spc-pill-label}

### Classical limit ($T \to \infty$)

Script: §3.4 Equipartition theorem · §3.3 Non-interacting systems
{: .spc-script}

#### Question

What is the mean energy $E$ for $k_B T \gg \hbar \omega$?

#### Answer

$$
E \to N k_B T
$$

#### Question

Explain this result without any calculation.

#### Hint

Count the quadratic terms in the classical Hamiltonian $\mathcal{H} = \frac{p^2}{2m} + \frac{1}{2} m \omega^2 x^2$.

#### Answer

Equipartition: each quadratic term carries $k_B T / 2$ on average. An oscillator has two (kinetic and potential), so $k_B T$ per oscillator. Formally, the classical $z = \frac{1}{h} \int e^{-\beta \mathcal{H}} \,\mathrm{d}x \,\mathrm{d}p = \frac{1}{\beta \hbar \omega}$ gives $E = N / \beta$.

#### Question

The zero-point energy $N \hbar \omega / 2$ is still in $E(T)$. So why does the curve approach $N k_B T$ and not $N k_B T + N \hbar \omega / 2$?

#### Hint

Expand $1 / (e^x - 1)$ for small $x = \beta \hbar \omega$ beyond the leading term $1 / x$.

#### Answer

$$
\frac{1}{e^x - 1} = \frac{1}{x} - \frac{1}{2} + \frac{x}{12} + \mathcal{O}(x^3)
$$

The $-\frac{1}{2}$ cancels the zero-point $\frac{1}{2}$ exactly, so

$$
E = N k_B T \left[ 1 + \frac{1}{12} \left( \frac{\hbar \omega}{k_B T} \right)^2 + \dots \right]
$$

The quantum curve approaches the classical line from above, with a gap that shrinks like $1 / T$.

</div>

<div class="spc-card" data-card="einstein/heat-curve" markdown="1">

$C(T)$
{: .spc-pill-label}

### Heat capacity $C(T)$

Script: §2.8 Einstein model · §3.6 Specific heat of a solid
{: .spc-script}

#### Question

Write down $C(T)$ of the Einstein solid. What is the Einstein temperature $\theta$?

#### Answer

With $\theta = \hbar \omega / k_B$ and $x = \theta / T$:

$$
C = N k_B \frac{x^2 e^x}{(e^x - 1)^2} = N k_B \frac{(x / 2)^2}{\sinh^2(x / 2)}
$$

#### Question

Derive it from $E(T)$.

#### Hint

$C = \partial E / \partial T$, and only the term with $\bar{n}$ depends on $T$. Use the chain rule with $\partial x / \partial T = -x / T$.

#### Answer

$$
C = N \hbar \omega \pdv{}{T} \frac{1}{e^{\theta / T} - 1}
  = N \hbar \omega \frac{e^x}{(e^x - 1)^2} \frac{\theta}{T^2}
  = N k_B \frac{x^2 e^x}{(e^x - 1)^2}
$$

#### Question

Where is the crossover between the two limits?

#### Answer

Around $T \sim \theta$, the only energy scale of the model. $C$ reaches half its classical value at $T \approx \theta / 3$, and already $C \approx 0.92 \, N k_B$ at $T = \theta$.

#### Links

- Compare the two-state system: $C = N k_B \, x^2 / (e^{x/2} + e^{-x/2})^2$. Only a sign differs, but it gives a hump instead of a plateau, since two levels can only store a bounded energy. See [Two-state system](#spc:group/two-state) (§2.8, end).

</div>

<div class="spc-card" data-card="einstein/heat-low" markdown="1">

$T \to 0$
{: .spc-pill-label}

### Freezing out ($T \to 0$)

Script: §2.8 Einstein model · §3.6 Specific heat of a solid
{: .spc-script}

#### Question

How does $C$ behave for $T \ll \theta$?

#### Answer

Exponentially suppressed:

$$
C \approx N k_B \left( \frac{\theta}{T} \right)^2 e^{-\theta / T}
$$

#### Question

What is the physical reason?

#### Hint

What is the smallest amount of energy one oscillator can take up?

#### Answer

There is an energy gap $\hbar \omega$ above the ground state. For $k_B T \ll \hbar \omega$, the probability to excite even one quantum is $\sim e^{-\hbar \omega / k_B T}$: the vibrations **freeze out**.

#### Question

Does this match experiments?

#### Answer

No. Real solids show $C \propto T^3$ at low temperatures. The atoms don't oscillate independently with one frequency, but collectively as sound waves (phonons) with arbitrarily low frequencies, so there is no gap. That is the Debye model (§3.6 Specific heat of a solid).

#### Links

- The fix: [Debye model](#spc:group/debye).
- The same freezing out happens to rotations and vibrations of [Molecular gases](#spc:group/molecular-gases).

</div>

<div class="spc-card" data-card="einstein/heat-high" markdown="1">

$T \gg \theta$
{: .spc-pill-label}

### Dulong–Petit law ($T \gg \theta$)

Script: §2.8 Einstein model · §3.4 Equipartition theorem
{: .spc-script}

#### Question

State the Dulong–Petit law as a formula.

#### Answer

For one mole of atoms:

$$
C = 3 N_A k_B = 3R \approx 24.9 \, \frac{\mathrm{J}}{\mathrm{mol \cdot K}}
$$

#### Question

Where does it come from?

#### Hint

How many oscillators does one atom contribute?

#### Hint

How many quadratic terms does each oscillator have, and what does equipartition say about them?

#### Answer

Each atom vibrates in 3 directions, so $N = 3 N_A$ oscillators. Each has 2 quadratic terms, i.e. $k_B T$. So $E = 3 N_A k_B T$, and $C = \partial E / \partial T = 3 N_A k_B$.

#### Question

Why does the quantum model reproduce this at high temperatures?

#### Answer

For $k_B T \gg \hbar \omega$, many levels are occupied and their spacing $\hbar \omega$ is negligible: the sum over levels becomes the classical integral, $z \to 1 / (\beta \hbar \omega)$. Expanding in $x = \theta / T$ gives

$$
C = N k_B \left( 1 - \frac{x^2}{12} + \dots \right)
$$

so $C$ approaches $N k_B$ from below.

</div>

<div class="spc-card" data-card="einstein/dos-classical" markdown="1">

classical $g(E)$
{: .spc-pill-label}

### Classical density of states

Script: §2.3 Density of states · §3.3 Non-interacting systems
{: .spc-script}

#### Question

What is the density of states $g(E)$ of one classical harmonic oscillator?

#### Hint

The states with $\mathcal{H}(x, p) \le E$ fill an ellipse in phase space. Every state occupies an area $h$.

#### Answer

The ellipse has the semi-axes $\sqrt{2 m E}$ and $\sqrt{2 E / m \omega^2}$, so $\Omega(E) = 2 \pi E / \omega$ and

$$
g(E) = \frac{1}{h} \dv{\Omega}{E} = \frac{1}{\hbar \omega} = \text{const.}
$$

#### Question

How do you get the classical partition function from $g(E)$?

#### Answer

$$
z = \int_0^\infty g(E) \, e^{-\beta E} \,\mathrm{d}E = \frac{1}{\beta \hbar \omega}
$$

Note: every energy interval of width $\hbar \omega$ holds exactly one state, spread out evenly.

#### Links

- [How Einstein quantized the solid](/blog/drafts/8ab6f615d8b3) explains this step by step.

</div>

<div class="spc-card" data-card="einstein/dos-quantized" markdown="1">

quantized $g(E)$
{: .spc-pill-label}

### Quantized density of states

Script: §2.3 Density of states · §3.3 Non-interacting systems
{: .spc-script}

#### Question

Einstein's key step: how does quantization change $g(E)$?

#### Hint

Still one state per interval of width $\hbar \omega$, but where in the interval?

#### Answer

All the weight moves onto the levels $\epsilon_n$:

$$
g(E) = \frac{1}{\hbar \omega}
\quad \longmapsto \quad
g(E) = \sum_{n = 0}^\infty \delta(E - \epsilon_n)
$$

#### Question

Show that this gives the canonical partition function.

#### Answer

$$
z = \int_0^\infty \sum_n \delta(E - \epsilon_n) \, e^{-\beta E} \,\mathrm{d}E = \sum_n e^{-\beta \epsilon_n}
$$

#### Question

Why can't we simply restrict the phase-space integral to the ellipses $\mathcal{H} = \epsilon_n$?

#### Answer

Curves have no area, so we would get $z = 0$. It is not enough to say _which_ energies are allowed, we also have to say _how many states_ sit at each.

#### Links

- [How Einstein quantized the solid](/blog/drafts/8ab6f615d8b3) follows Einstein's 1907 paper on this.

</div>
