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
  Words for the canvas (see SPECS.md). world.ts puts .spc-intro and [data-note] onto the
  canvas, quiz.ts turns a [data-card] into the questions of the side panel. In a card, "#### Question",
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

<!-- Subtitles of the cluster headings in topics.ts, by heading id. -->

<div class="spc-headings" markdown="1">

Probability, equilibrium, equipartition
{: data-heading="foundations"}

§2: fixed $E, V, N$
{: data-heading="microcanonical"}

§3: fixed $T, V, N$
{: data-heading="canonical"}

§4: fixed $T, V, \mu$
{: data-heading="grandcanonical"}

§5: Fermi–Dirac and Bose–Einstein statistics
{: data-heading="quantum-fluids"}

Applications, less in focus in the course
{: data-heading="further"}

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

<div class="spc-note" data-note="einstein/recipe" markdown="1">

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
- The derivation in full detail is in my post [How Einstein quantized the solid](/blog/2026/einstein-solid).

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

- [How Einstein quantized the solid](/blog/2026/einstein-solid) explains this step by step.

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

- [How Einstein quantized the solid](/blog/2026/einstein-solid) follows Einstein's 1906 paper on this.

</div>

<!-- ============================================================================== -->
<!-- Axis labels and notes of the groups beyond the Einstein solid, in script order. -->

<div class="spc-axis-labels" data-plot="probability-binomial" markdown="1">

$p_i$
{: .spc-y-label}

$i$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="probability-walk" markdown="1">

$x / a$
{: .spc-y-label}

$t / \tau$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="equilibrium-sharing" markdown="1">

$\Omega_1 \Omega_2$, scaled to 1
{: .spc-y-label}

$E_1 / E$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="ideal-gas-maxwell" markdown="1">

$f(v) \cdot \sqrt{k_B T / m}$
{: .spc-y-label}

$v / \sqrt{k_B T / m}$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="two-state-energy" markdown="1">

$E / N \epsilon$
{: .spc-y-label}

$k_B T / \epsilon$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="two-state-heat" markdown="1">

$C / N k_B$
{: .spc-y-label}

$k_B T / \epsilon$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="two-state-entropy" markdown="1">

$S / N k_B$
{: .spc-y-label}

$E / N \epsilon$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="polymer-extension" markdown="1">

$L / N a$
{: .spc-y-label}

$F a / k_B T$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="toy-models-zipper" markdown="1">

$\langle n \rangle$
{: .spc-y-label}

$k_B T / \epsilon$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="toy-models-paramagnet" markdown="1">

$\langle M \rangle / N \mu$
{: .spc-y-label}

$\mu h / k_B T$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="debye-heat" markdown="1">

$C / 3 N k_B$
{: .spc-y-label}

$T / \theta_D$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="debye-dos" markdown="1">

$D(\omega) \cdot \omega_D$
{: .spc-y-label}

$\omega / \omega_D$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="debye-dispersion" markdown="1">

$\omega \, / \, 2 \sqrt{\kappa / m}$
{: .spc-y-label}

$k a / \pi$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="molecular-staircase" markdown="1">

$C / N k_B$
{: .spc-y-label}

$T / \theta_r$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="molecular-rotor" markdown="1">

$C_\text{rot} / N k_B$
{: .spc-y-label}

$T / \theta_r$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="molecular-hydrogen" markdown="1">

$C_\text{rot} / N k_B$
{: .spc-y-label}

$T / \theta_r$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="black-body-planck" markdown="1">

$u(\omega) \cdot \pi^2 \hbar^2 c^3 / (k_B T)^3$
{: .spc-y-label}

$\hbar \omega / k_B T$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="grand-canonical-langmuir" markdown="1">

$\langle n \rangle$
{: .spc-y-label}

$p / p^*$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="fermi-occupation" markdown="1">

$n(\epsilon)$
{: .spc-y-label}

$\epsilon / \epsilon_F$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="fermi-heat" markdown="1">

$C / N k_B$
{: .spc-y-label}

$T / T_F$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="bose-condensate" markdown="1">

$N_0 / N, \; N_e / N$
{: .spc-y-label}

$T / T_c$
{: .spc-x-label}

</div>

<div class="spc-axis-labels" data-plot="bose-heat" markdown="1">

$C / N k_B$
{: .spc-y-label}

$T / T_c$
{: .spc-x-label}

</div>

<!-- Notes: a title, one line, and a button that opens the card with the same id. -->

<div class="spc-note" data-note="probability/poisson" markdown="1">

### Poisson distribution

What becomes of the binomial distribution for rare events?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/bayes" markdown="1">

### Bayes' theorem

How do you update a probability when new data comes in?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/characteristic-function" markdown="1">

### Characteristic function

How do you get all moments from one function, and when are there none?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/fokker-planck" markdown="1">

### Fokker–Planck equation

Sheet 2: why must diffusion and friction be related?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/entropy" markdown="1">

### Information entropy

Which distribution is the least biased, and how does it lead to $S = k_B \ln \Omega$?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/mutual-information" markdown="1">

### Mutual information

Sheet 3: how much does the fruit tell you about the box?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="probability/clt" markdown="1">

### Central limit theorem

Why does the Gauss distribution show up everywhere?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="equilibrium/postulate" markdown="1">

### The fundamental postulate

Why should all microstates of an isolated system be equally likely?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="equilibrium/boltzmann" markdown="1">

### From microcanonical to canonical

Where does the Boltzmann factor $e^{-\beta E}$ come from?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="ideal-gas/states" markdown="1">

### Equations of state

Get $E$, $p$ and $\mu$ of the ideal gas from one function $S(E, V, N)$.

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="ideal-gas/gibbs" markdown="1">

### Gibbs factor and mixing

What goes wrong without the $1 / N!$, and when does mixing raise the entropy?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="two-state/pressure" markdown="1">

### Pressure of a two-state system

Sheet 5: what if the excitation energy depends on the volume?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="two-state/lattice" markdown="1">

### Atoms on a lattice

Sheet 4: what is the chemical potential of a few atoms on many sites?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="polymer/entropy" markdown="1">

### Entropy of a chain

Why does a polymer pull back, although stretching costs no energy?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="polymer/bundle" markdown="1">

### Polymer bundle

Sheet 5: a 2D chain whose transverse segments cost energy.

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="debye/phonons" markdown="1">

### Counting phonons

Sheet 7: how many phonons are there at low and at high $T$?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="debye/optical" markdown="1">

### Optical phonons

Sheet 7: what changes for a crystal with two atoms per unit cell?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="equilibrium/equipartition" markdown="1">

### Equipartition theorem

When does each quadratic term carry $k_B T / 2$, and why?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="molecular-gases/anharmonic" markdown="1">

### Anharmonic vibrations

Sheet 8: how does a softer potential change the heat capacity?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="black-body/stefan-boltzmann" markdown="1">

### Stefan–Boltzmann law

How does the emitted power scale with $T$, and how warm should the earth be?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="black-body/photons" markdown="1">

### Counting photons

Sheet 7: how many photons fill the universe?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="black-body/pressure" markdown="1">

### Radiation pressure

Why $p = E / 3V$ for light, but $2E / 3V$ for an ideal gas? Sheets 5 and 6.

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="grand-canonical/ensemble" markdown="1">

### The grandcanonical ensemble

Exchange of energy and particles: the distribution and its fluctuations.

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="grand-canonical/mass-action" markdown="1">

### Law of mass action

How does $\sum_i \nu_i \mu_i = 0$ fix the composition of a reacting mixture?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="grand-canonical/fermi-trap" markdown="1">

### A two-level fermion trap

Sheet 8: fermions on a site with two levels, in contact with a reservoir.

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="fermi/counting" markdown="1">

### Fermions versus bosons

Two particles, two states: how many microstates are there?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="fermi/occupation-numbers" markdown="1">

### Occupation numbers

Why is $Z_G$ of free quantum particles a product over single-particle states?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="fermi/pressure" markdown="1">

### Fermi pressure

Why does a Fermi gas push back even at $T = 0$, and what does it hold up?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="fermi/holes" markdown="1">

### Particle–hole symmetry

Sheet 9: why may you count the empty states instead of the particles?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="bose/trap" markdown="1">

### Condensates in atom traps

How does Bose–Einstein condensation work in a harmonic trap?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<div class="spc-note" data-note="bose/classical-limit" markdown="1">

### Classical limit

When do quantum fluids become the classical ideal gas?

<button type="button" class="spc-quiz">Quiz me</button>

</div>

<!-- ============================================================================== -->
<!-- Cards: §1 Probability -->

<div class="spc-card" data-card="probability/binomial" markdown="1">

$p_i$
{: .spc-pill-label}

### Binomial distribution

Script: §1.8 Binomial distribution · §1.7 Average and variance · Sheet 1, Exercise 1.1 · Sheet 3, Exercise 1.3
{: .spc-script}

#### Question

$N$ independent trials each succeed with probability $p$. What is the probability $p_i$ of exactly $i$ successes?

#### Hint

How likely is one particular sequence with $i$ successes, and how many such sequences are there?

#### Answer

$$
p_i = \binom{N}{i} p^i q^{N - i}, \qquad q = 1 - p
$$

Every sequence with $i$ successes has probability $p^i q^{N - i}$, and the binomial coefficient counts them. Normalized, since $\sum_i p_i = (p + q)^N = 1$.

#### Question

Compute the mean and the variance.

#### Hint

Treat $p$ and $q$ as independent variables: $p \, \partial_p$ acting on $(p + q)^N$ pulls down a factor $i$ in every term. Set $p + q = 1$ only at the very end.

#### Answer

$$
\langle i \rangle = p \, \partial_p (p + q)^N = N p, \qquad
\langle i^2 \rangle = (p \, \partial_p)^2 (p + q)^N = N p + N (N - 1) p^2
$$

so $\sigma^2 = N p q$. Shortcut: $i$ is a sum of $N$ independent 0/1 variables with mean $p$ and variance $p q$, and means and variances add.

#### Question

Sheet 1: and the third moment $\langle i^3 \rangle$?

#### Hint

One more $p \, \partial_p$. Or start from the factorial moment $\langle i (i - 1) (i - 2) \rangle$.

#### Answer

$$
\langle i^3 \rangle = N p + 3 N (N - 1) p^2 + N (N - 1) (N - 2) p^3
$$

Factorial moments are simpler, since each factor cancels against the binomial coefficient: $\langle i (i - 1) (i - 2) \rangle = N (N - 1) (N - 2) p^3$. With $i^3 = i (i - 1) (i - 2) + 3 i (i - 1) + i$, the rest follows.

#### Question

Sheet 3: calculate the third cumulant $\kappa_3 = \langle (i - \mu)^3 \rangle$.

#### Hint

Expand it and insert the moments. Or shorter: cumulants of independent variables add.

#### Answer

$i$ is a sum of $N$ independent 0/1 variables. One of them has $\langle i \rangle = \langle i^2 \rangle = \langle i^3 \rangle = p$, so its third cumulant is $p - 3 p^2 + 2 p^3 = p q (q - p)$, and

$$
\kappa_3 = \langle i^3 \rangle - 3 \langle i^2 \rangle \langle i \rangle + 2 \langle i \rangle^3 = N p q (q - p)
$$

#### Question

The plot shows $N = 20$, $p = 0.3$: slightly lopsided. How does the skewness $\kappa_3 / \sigma^3$ depend on $p$ and $N$?

#### Answer

$$
\frac{\kappa_3}{\sigma^3} = \frac{q - p}{\sqrt{N p q}}
$$

Positive for $p < \frac{1}{2}$, zero for $p = \frac{1}{2}$, negative for $p > \frac{1}{2}$. It diverges for $p \to 0$ and $p \to 1$, where the distribution is squeezed against its edge. And it falls like $1 / \sqrt{N}$: here $0.4 / \sqrt{4.2} \approx 0.2$, the tail towards large $i$ is the longer one.

#### Links

- The large-$N$ limit: [Gauss](#spc:card/probability/gauss), the rare-event limit: [Poisson](#spc:card/probability/poisson).
- The same binomial coefficient counts the microstates of the [Two-state system](#spc:card/two-state/entropy) and of a [1D polymer](#spc:card/polymer/entropy).

</div>

<div class="spc-card" data-card="probability/gauss" markdown="1">

Gauss
{: .spc-pill-label}

### From binomial to Gauss

Script: §1.9 Gauss distribution · Sheet 1, Exercise 1.2 · Sheet 2, Exercise 1.1 · Sheet 2, Exercise A
{: .spc-script}

#### Question

For large $N$, the binomial distribution approaches a Gaussian. Which one?

#### Answer

$$
p(i) \approx \frac{1}{\sqrt{2 \pi \sigma^2}} \, e^{-(i - \mu)^2 / 2 \sigma^2},
\qquad \mu = N p, \quad \sigma^2 = N p q
$$

#### Question

Derive it.

#### Hint

Don't expand $p_i$ itself, but $\ln p_i$, which varies much more slowly. Use Stirling's formula $\ln n! \approx n \ln n - n$.

#### Hint

Expand $\ln p_i$ to second order around its maximum.

#### Answer

With Stirling, $\dv{\ln p_i}{i} \approx -\ln i + \ln (N - i) + \ln p - \ln q$, which vanishes at $i = N p$. The second derivative is $-\frac{1}{i} - \frac{1}{N - i} = -\frac{1}{N p q}$ there. So

$$
\ln p_i \approx \ln p_\text{max} - \frac{(i - N p)^2}{2 N p q}
$$

and normalization fixes the prefactor. Higher orders are suppressed by powers of $1 / \sqrt{N}$.

#### Question

Sheet 1: show that $\mu$ and $\sigma^2$ in the Gaussian really are its mean and variance.

#### Hint

Substitute $y = x - \mu$. For $\langle y^2 \rangle$, differentiate $\int_{-\infty}^\infty e^{-a y^2} \, \mathrm{d} y = \sqrt{\pi / a}$ with respect to $a$.

#### Answer

$\langle y \rangle = 0$, since the integrand is odd, so $\langle x \rangle = \mu$. The derivative gives $\int y^2 e^{-a y^2} \, \mathrm{d} y = \frac{1}{2a} \sqrt{\pi / a}$, so $\langle y^2 \rangle = \frac{1}{2a} = \sigma^2$ with $a = 1 / 2 \sigma^2$. Then $\langle x^2 \rangle = \langle (y + \mu)^2 \rangle = \sigma^2 + \mu^2$.

#### Question

Sheet 2: where does Stirling's formula come from? Derive it with its next term, $\ln n! \approx n \ln n - n + \frac{1}{2} \ln (2 \pi n)$.

#### Hint

Start from $n! = \int_0^\infty x^n e^{-x} \, \mathrm{d} x$ and substitute $x = n y$.

#### Hint

The integrand becomes $e^{n f(y)}$. For large $n$, only the surroundings of the maximum of $f$ count (saddle point).

#### Answer

$$
n! = n^{n + 1} \int_0^\infty e^{n f(y)} \, \mathrm{d} y, \qquad f(y) = \ln y - y
$$

$f' = \frac{1}{y} - 1$ vanishes at $y = 1$, where $f = -1$ and $f'' = -1$. So $f(y) \approx -1 - \frac{1}{2} (y - 1)^2$, and the integral is a Gaussian of width $1 / \sqrt{n}$:

$$
n! \approx n^{n + 1} e^{-n} \sqrt{\frac{2 \pi}{n}} = \sqrt{2 \pi n} \; n^n e^{-n}
$$

Its narrow width allows extending the limits to $\pm \infty$. Already for $n = 10$, $\ln n!$ is off by only $0.01$.

#### Question

Why does this matter so much for statistical physics?

#### Answer

The relative width $\sigma / \mu = \sqrt{q / (p N)}$ falls like $1 / \sqrt{N}$. For $N \sim 10^{23}$, the distribution is so sharp that a macroscopic quantity takes its mean value with certainty. That is why thermodynamics is deterministic.

#### Links

- The same $1 / \sqrt{N}$ in [Two gases share energy](#spc:card/equilibrium/width).
- The general reason: [Central limit theorem](#spc:card/probability/clt).

</div>

<div class="spc-card" data-card="probability/walk" markdown="1">

$x(t)$
{: .spc-pill-label}

### One random walk

Script: §1.11 Random walks · Sheet 2, Exercise 1
{: .spc-script}

#### Question

A walker makes $N$ steps of length $a$, to the left or right with probability $\frac{1}{2}$ each. How is its position $x$ distributed?

#### Answer

With $i$ steps to the right, $x = (2 i - N) a$, and $i$ is binomial with $p = \frac{1}{2}$. For large $N$, $x$ is Gaussian with $\langle x \rangle = 0$ and $\langle x^2 \rangle = N a^2$.

#### Question

Sheet 2: write down the probability $p(N, m)$ to be at $x = m a$ after $N$ steps, and its limit for large $N$.

#### Hint

How many steps to the right does it take to get to $m$? And which $m$ can be reached at all?

#### Answer

$$
p(N, m) = \frac{1}{2^N} \, \frac{N!}{\left( \frac{N + m}{2} \right)! \, \left( \frac{N - m}{2} \right)!}
\approx \frac{2}{\sqrt{2 \pi N}} \, e^{-m^2 / 2N}
$$

The 2 is easy to miss: $m$ has the same parity as $N$, so only every second $m$ can be reached, and those share the whole probability. The derivation is the one for the [binomial distribution](#spc:card/probability/gauss).

#### Question

The walk in the plot starts at $0$, and $\langle x \rangle = 0$. Why does it spend almost all its time above $0$ instead of oscillating around it?

#### Hint

What is $\langle x \rangle$ an average over? And what does a single walk remember of its starting point?

#### Answer

$\langle x \rangle = 0$ is an average over many walks. A single walk has no restoring force: every step starts afresh from wherever it is, so it drifts away by $\sim a \sqrt{N}$. In 1D it does return to $0$ eventually, but the waiting times between returns are long-tailed. By the arcsine law, the fraction of time spent on one side is most likely close to $0$ or $1$, not $\frac{1}{2}$.

#### Links

- A 1D polymer is a random walk in space: [Entropic elasticity](#spc:card/polymer/spring).

</div>

<div class="spc-card" data-card="probability/diffusion" markdown="1">

$\pm \sigma(t)$
{: .spc-pill-label}

### Diffusion

Script: §1.11 Random walks · §1.13 Addition of random variables · Sheet 2, Exercise 1, Part 2
{: .spc-script}

#### Question

One step of length $a$ every time $\tau$. How does the spread of many walkers grow with time?

#### Answer

$$
\langle x^2 \rangle = N a^2 = \frac{a^2}{\tau} \, t = 2 D t, \qquad D = \frac{a^2}{2 \tau}
$$

The spread grows like $\sqrt{t}$: diffusive, not ballistic ($\propto t$).

#### Question

Derive $\langle x^2 \rangle = N a^2$ without the binomial distribution.

#### Hint

Write $x = \sum_j s_j$ with independent steps $s_j = \pm a$.

#### Answer

$$
\langle x^2 \rangle = \sum_j \langle s_j^2 \rangle + \sum_{j \ne k} \langle s_j \rangle \langle s_k \rangle = N a^2 + 0
$$

Variances of independent variables add.

#### Question

You simulate $M$ walks and fit $\langle x^2 \rangle \propto t^\alpha$ (sheet 2). What do you expect for $\alpha$, how do you get $D$, and why does the curve get smoother for larger $M$?

#### Answer

$\alpha = 1$: a straight line of slope 1 in a log-log plot, and $D$ from the prefactor of $\langle x^2 \rangle = 2 D t$. The MSD curve is a sample mean over $M$ walks, so its noise falls like $1 / \sqrt{M}$: its variance is $\mathrm{Var}(x^2) / M$, with $\mathrm{Var}(x^2) = 2 \langle x^2 \rangle^2$ for a Gaussian.

</div>

<div class="spc-card" data-card="probability/poisson" markdown="1">

### Poisson distribution

Script: §1.10 Poisson distribution · Sheet 1, Exercise 1.3 · Sheet 1, Exercise A
{: .spc-script}

#### Question

Take the binomial distribution in the limit $N \to \infty$, $p \to 0$ with $\mu = N p$ fixed. What do you get?

#### Answer

$$
p_i = \frac{\mu^i}{i!} \, e^{-\mu}
$$

#### Question

Derive it.

#### Hint

For $i \ll N$: $\frac{N!}{(N - i)!} \approx N^i$ and $(1 - p)^{N - i} \approx (1 - \mu / N)^N$.

#### Answer

$$
p_i \approx \frac{N^i}{i!} \left( \frac{\mu}{N} \right)^i \left( 1 - \frac{\mu}{N} \right)^N \to \frac{\mu^i}{i!} \, e^{-\mu}
$$

#### Question

Mean and variance?

#### Answer

Both $\mu$. From the binomial $N p q$ with $q \to 1$, or directly: $\langle i (i - 1) \rangle = \mu^2$, so $\langle i^2 \rangle = \mu + \mu^2$ and $\sigma^2 = \mu$.

#### Question

Sheet 1: and the fourth moment $\langle i^4 \rangle$?

#### Hint

What is $\langle i (i - 1) \cdots (i - k + 1) \rangle$?

#### Answer

The factorial moments are simply $\mu^k$: the factors cancel against $i!$, and the rest of the sum is $\mu^k e^\mu$. With $i^4 = i (i - 1) (i - 2) (i - 3) + 6 i (i - 1) (i - 2) + 7 i (i - 1) + i$:

$$
\langle i^4 \rangle = \mu^4 + 6 \mu^3 + 7 \mu^2 + \mu
$$

#### Question

Sheet 1: how likely is it that two of $150$ students share a birthday? And from how many students on is it more likely than not?

#### Hint

Calculate the probability that all birthdays are different.

#### Answer

Student $k + 1$ has to avoid the $k$ days already taken:

$$
P(\text{all different}) = \prod_{k = 0}^{n - 1} \left( 1 - \frac{k}{365} \right)
$$

For $n = 150$ this is $\approx 2 \cdot 10^{-16}$, so a shared birthday is practically certain. It drops below $\frac{1}{2}$ at only $n = 23$.

#### Question

Why so few? Estimate it with the Poisson distribution.

#### Hint

Count pairs of students, not students.

#### Answer

There are $\frac{n (n - 1)}{2}$ pairs, and each coincides with the small probability $\frac{1}{365}$. So the number of coincidences is roughly Poisson-distributed with $\mu = \frac{n (n - 1)}{2 \cdot 365}$, and none happens with $e^{-\mu}$. That is $\frac{1}{2}$ for $\mu = \ln 2$, i.e. $n (n - 1) \approx 506 = 23 \cdot 22$. The number of pairs grows like $n^2$.

#### Links

- The particle number of an ideal gas fluctuates like this: $\sigma_N^2 = \langle N \rangle$, see [Grandcanonical ensemble](#spc:card/grand-canonical/ensemble).

</div>

<div class="spc-card" data-card="probability/bayes" markdown="1">

### Bayes' theorem

Script: §1.5 Joint, marginal and conditional probabilities · §1.6 Bayesian interpretation of probability · Sheet 1, Exercise B
{: .spc-script}

#### Question

Derive Bayes' theorem.

#### Hint

Write the joint probability $p(A, B)$ with the product rule in two ways.

#### Answer

$p(A, B) = p(A \vert B) \, p(B) = p(B \vert A) \, p(A)$, so

$$
p(A \vert B) = \frac{p(B \vert A) \, p(A)}{p(B)}, \qquad p(B) = \sum_{A'} p(B \vert A') \, p(A')
$$

where the denominator comes from the sum rule.

#### Question

Read it as learning: hypothesis $H$, data $D$. What are the parts called?

#### Answer

$p(H \vert D) \propto p(D \vert H) \, p(H)$: posterior $\propto$ likelihood $\times$ prior. Today's posterior is tomorrow's prior when more data comes in.

#### Question

Sheet 1: before 9/11, take $P(A) = 5 \cdot 10^{-5}$ for a terrorist attack on a given day. By accident, planes had hit a skyscraper in New York on two of the last $25\,000$ days. In an attack, a plane surely hits. How likely was an attack after the first plane, and after the second?

#### Hint

$P(B \vert \bar{A}) = 2 / 25\,000 = 8 \cdot 10^{-5}$ and $P(B \vert A) = 1$. For the second plane, start from the result for the first.

#### Answer

$$
p_1 = \frac{p_0}{p_0 + P(B \vert \bar{A}) \, (1 - p_0)} \approx 0.38
$$

$$
p_2 = \frac{p_1}{p_1 + P(B \vert \bar{A}) \, (1 - p_1)} \approx 0.9999
$$

Both explanations are about equally rare ($8 \cdot 10^{-5}$ against $5 \cdot 10^{-5}$), so one plane leaves it open, with an accident slightly ahead. After two, an accident is practically ruled out: two independent accidents would be needed.

#### Question

A coin with unknown bias $\mu$ and a flat prior shows $m$ heads in $N$ throws. What is the posterior?

#### Answer

The likelihood is binomial, read as a function of $\mu$:

$$
p(\mu \vert m) \propto \mu^m (1 - \mu)^{N - m}
$$

a beta distribution, peaked at $\mu = m / N$ with a width $\propto 1 / \sqrt{N}$. A beta prior stays a beta distribution (conjugate prior), whose parameters act like pseudo-counts.

#### Question

Frequentist versus Bayesian, in one sentence each. And what does statistical physics do?

#### Answer

Frequentist: probability is the limit of a relative frequency in many repetitions. Bayesian: probability is a degree of belief, updated with data, starting from a prior. Statistical physics needs neither many repetitions nor a free prior: one system with very many degrees of freedom provides the statistics.

</div>

<div class="spc-card" data-card="probability/characteristic-function" markdown="1">

### Characteristic function

Script: §1.7 Average and variance · §1.13 Addition of random variables · Sheet 3, Exercise 1.1–1.2
{: .spc-script}

#### Question

What is the characteristic function of a random variable, and what is it good for?

#### Answer

$G(k) = \langle e^{i k x} \rangle$, the Fourier transform of the distribution. It generates the moments, $\langle x^m \rangle = (-i)^m \, G^{(m)}(0)$, and its logarithm generates the cumulants (mean, variance, ...). For a sum of independent variables, the characteristic functions multiply and the cumulants add.

#### Question

Sheet 3: an experiment succeeds with probability $q$. The first success comes in attempt $n = 1, 2, \dots$ with $p_n = q (1 - q)^{n - 1}$. Find $G(k)$ and the first two moments.

#### Hint

It is a geometric series in $(1 - q) \, e^{i k}$.

#### Answer

$$
G(k) = \frac{q \, e^{i k}}{1 - (1 - q) \, e^{i k}}
$$

$$
\langle n \rangle = \frac{1}{q}, \qquad
\langle n^2 \rangle = \frac{2 - q}{q^2}
$$

So the variance is $\frac{1 - q}{q^2}$. Checks: $G(0) = 1$, and for $q = 1$ the first attempt always succeeds. With $q = \frac{1}{6}$, you wait six throws for a six on average.

#### Question

Sheet 3: normalize the Cauchy (Lorentz) distribution $f(x) = c \, \frac{\gamma}{(x - x_0)^2 + \gamma^2}$. What are its median and its moments?

#### Hint

How does $f(x)$ decay for large $\lvert x \rvert$? Compare the integrands of $\langle x \rangle$ and $\langle x^2 \rangle$.

#### Answer

$c = \frac{1}{\pi}$ (the integral is an $\arctan$), and the median is $x_0$ by symmetry. But the tails $\sim 1 / x^2$ are too heavy for moments: $\langle x \rangle$ is undefined ($\infty - \infty$, each half diverges logarithmically), and $\langle x^2 \rangle = \infty$.

#### Question

What does that mean for values far from the median, compared to a Gaussian?

#### Answer

They are far more common. For $\gamma = 1$, $P(\lvert x - x_0 \rvert > a) \approx \frac{2}{\pi a}$: about $6 \, \%$ of the values lie further away than $10 \gamma$. For a Gaussian, $10 \sigma$ has a probability of $\sim 10^{-23}$. A few huge values dominate every average, so the sample mean never settles down, but the sample median does.

#### Links

- The skewness, a normalized third cumulant: [Binomial distribution](#spc:card/probability/binomial).
- Why sums become Gaussian, and why Cauchy variables don't: [Central limit theorem](#spc:card/probability/clt).

</div>

<div class="spc-card" data-card="probability/fokker-planck" markdown="1">

### Fokker–Planck equation

Script: §1.11 Random walks (rate equation approach) · Sheet 2, Exercise B
{: .spc-script}

#### Question

A random walker has a drift velocity $v(x)$ and a diffusion constant $D(x)$. Which equation does $p(x, t)$ obey, and why does it have the form of a continuity equation?

#### Answer

$$
\partial_t p = -\partial_x J, \qquad J = v(x) \, p - \partial_x \left( D(x) \, p \right)
$$

the Fokker–Planck equation. Probability is conserved: it only flows from one place to another, with a drift current and a diffusion current. Derivation: expand the balance of the jumps to second order in $\Delta x$, with the jump probabilities taken where the walker starts,

$$
\begin{aligned}
p(x, t + \Delta t) = {} & (p_\text{right} \, p)(x - \Delta x, t) \\
& + (p_\text{left} \, p)(x + \Delta x, t)
\end{aligned}
$$

(plus a probability to stay, if $D$ depends on $x$).

#### Question

Sheet 2: an overdamped particle sits in a harmonic potential $U = \frac{1}{2} k x^2$, e.g. a colloid in an optical trap. What is its stationary distribution?

#### Hint

Overdamped means that friction balances the force: $\xi v = -\partial_x U = -k x$.

#### Hint

Stationary means that $J$ is constant. What is its value at $x = \pm \infty$?

#### Answer

$J$ vanishes at infinity, so everywhere: drift and diffusion balance at every point.

$$
-\frac{k x}{\xi} \, p_s = D \, \partial_x p_s
\;\; \Rightarrow \;\;
p_s = \sqrt{\frac{k}{2 \pi \xi D}} \; e^{-k x^2 / 2 \xi D}
$$

#### Question

Compare with the Boltzmann distribution. What follows for $D$ and $\xi$?

#### Answer

$p_s \propto e^{-U / k_B T}$ requires

$$
D = \frac{k_B T}{\xi}
$$

the Einstein relation. Friction and diffusion both come from collisions with the same solvent molecules, so they can't be independent: the more friction, the less diffusion (a fluctuation–dissipation relation).

#### Question

What are the first two moments of $p_s$, and what do they mean?

#### Answer

$\langle x \rangle = 0$, the minimum of the potential, and $\langle x^2 \rangle = \xi D / k = k_B T / k$. So $\langle U \rangle = \frac{1}{2} k_B T$: equipartition. The friction only sets how fast this state is reached. In the lab, $\langle x^2 \rangle$ is used to measure the stiffness $k$ of an optical trap.

#### Links

- Without the trap, the spread grows forever: [Diffusion](#spc:card/probability/diffusion).
- [Equipartition theorem](#spc:card/equilibrium/equipartition)

</div>

<div class="spc-card" data-card="probability/entropy" markdown="1">

### Information entropy

Script: §1.14 Information entropy · §1.16 Connections between information theory and statistical physics · Sheet 3, Exercise A
{: .spc-script}

#### Question

What is the Shannon entropy of a distribution $p_i$?

#### Answer

$S = -\sum_i p_i \ln p_i$ (times $k_B$ in physics): the missing information. It is $0$ for certainty and $\ln \Omega$ for $\Omega$ equally likely outcomes.

#### Question

Maximize $S$ with normalization as the only constraint. What do you get?

#### Hint

Lagrange multiplier $\lambda$ for $\sum_i p_i = 1$.

#### Answer

$-\ln p_i - 1 - \lambda = 0$, so all $p_i$ are equal: $p_i = 1 / \Omega$ and $S = \ln \Omega$. That is the microcanonical ensemble with $S = k_B \ln \Omega$.

#### Question

And if the mean energy $\langle E \rangle$ is fixed as well?

#### Answer

A second multiplier $\beta$ gives $-\ln p_i - 1 - \lambda - \beta E_i = 0$, so

$$
p_i = \frac{e^{-\beta E_i}}{Z}
$$

the Boltzmann distribution, with $\beta$ fixed by $\langle E \rangle$ (it turns out to be $1 / k_B T$).

#### Question

Sheet 3: now the system also exchanges particles, and $\langle N \rangle$ is fixed too. What is $p_i$, and what does the new multiplier mean?

#### Answer

A third multiplier $\gamma$ gives $-\ln p_i - 1 - \lambda - \beta E_i - \gamma N_i = 0$, so

$$
p_i = \frac{1}{Z_G} \, e^{-\beta E_i - \gamma N_i} = \frac{1}{Z_G} \, e^{-\beta (E_i - \mu N_i)}
$$

with $\gamma = -\beta \mu$: the grandcanonical ensemble. As $\beta$ stands for the temperature of the energy reservoir, $\gamma$ stands for the chemical potential of the particle reservoir.

#### Links

- For two outcomes, $S$ is the entropy of the [Two-state system](#spc:card/two-state/entropy).
- The physical derivation of the Boltzmann factor: [From microcanonical to canonical](#spc:card/equilibrium/boltzmann), and with particles: [The grandcanonical ensemble](#spc:card/grand-canonical/ensemble).

</div>

<div class="spc-card" data-card="probability/mutual-information" markdown="1">

### Mutual information

Script: §1.15 Mutual information · §1.5 Joint, marginal and conditional probabilities · Sheet 3, Exercise B
{: .spc-script}

#### Question

Two random variables $x$ and $y$ have the joint distribution $p_{x, y}$. Define the joint entropy, the conditional entropy and the mutual information.

#### Answer

$$
\begin{aligned}
S(x, y) &= -\sum_{x, y} p_{x, y} \ln p_{x, y} \\
S(x \vert y) &= -\sum_{x, y} p_{x, y} \ln p_{x \vert y} \\
I(x; y) &= \sum_{x, y} p_{x, y} \ln \frac{p_{x, y}}{p_x \, p_y}
\end{aligned}
$$

$S(x \vert y)$ is the uncertainty about $x$ that remains once $y$ is known, and $I$ is what the two have in common.

#### Question

How are they related?

#### Hint

Insert $p_{x, y} = p_{x \vert y} \, p_y$ into the logarithms.

#### Answer

$$
\begin{aligned}
S(x, y) &= S(y) + S(x \vert y) = S(x) + S(y \vert x) \\
&= S(x \vert y) + S(y \vert x) + I(x; y)
\end{aligned}
$$

so $I(x; y) = S(x) - S(x \vert y) = S(x) + S(y) - S(x, y)$: how much $y$ reduces the uncertainty about $x$, and vice versa. Think of two overlapping circles $S(x)$ and $S(y)$, with $I$ as the overlap.

#### Question

Sheet 3: a box $y$ is chosen, left or right with $p(l) = \frac{4}{10}$, $p(r) = \frac{6}{10}$, and a fruit $x$ is drawn from it: an apple with $p(a \vert l) = \frac{1}{4}$, $p(a \vert r) = \frac{3}{4}$, else an orange. Joint probabilities and mutual information?

#### Answer

$p_{a, l} = \frac{2}{20}$, $p_{o, l} = \frac{6}{20}$, $p_{a, r} = \frac{9}{20}$, $p_{o, r} = \frac{3}{20}$, with the sum 1. So $p_a = \frac{11}{20}$ and $p_o = \frac{9}{20}$. In units of nats (natural logarithm):

- $S(x, y) = 1.235$, $S(x) = 0.688$, $S(y) = 0.673$
- $S(x \vert y) = 0.562$, $S(y \vert x) = 0.547$
- $I(x; y) = 0.688 + 0.673 - 1.235 = 0.126$

The fruit gives away $0.126 / 0.673 \approx 19 \, \%$ of the information about the box.

#### Question

Why is $I \ge 0$, and when is it zero?

#### Hint

$I$ is a Kullback–Leibler divergence $D(p \Vert q) = \sum_x p_x \ln \frac{p_x}{q_x}$ between which two distributions?

#### Answer

Between $p_{x, y}$ and the product $p_x \, p_y$. By Jensen's inequality, $\langle -\ln \frac{q}{p} \rangle \ge -\ln \langle \frac{q}{p} \rangle = -\ln 1 = 0$. Equality holds only if $p_{x, y} = p_x \, p_y$, i.e. for independent variables. On average, knowing $y$ never increases the uncertainty about $x$.

#### Links

- [Information entropy](#spc:card/probability/entropy) · [Bayes' theorem](#spc:card/probability/bayes): from the fruit back to the box.

</div>

<div class="spc-card" data-card="probability/clt" markdown="1">

### Central limit theorem

Script: §1.12 Computation with random variables · §1.13 Addition of random variables · Sheet 3, Exercise 1.2
{: .spc-script}

#### Question

$Y = \sum_{j = 1}^N X_j$ is a sum of independent, identically distributed variables with mean $\mu$ and variance $\sigma^2$. Mean and variance of $Y$?

#### Answer

$N \mu$ and $N \sigma^2$. The relative width $\sqrt{N} \sigma / N \mu$ falls like $1 / \sqrt{N}$.

#### Question

How is $Y$ distributed for large $N$, and why?

#### Hint

The characteristic function $G(k) = \langle e^{i k X} \rangle$ turns a sum of independent variables into a product.

#### Answer

$G_Y(k) = G(k)^N = e^{N \ln G(k)}$, and $\ln G(k) = i \mu k - \frac{1}{2} \sigma^2 k^2 + \mathcal{O}(k^3)$ (the cumulants). The $n$-th cumulant of $Y$ grows like $N$, but relative to the width it shrinks like $N^{1 - n/2}$. What remains is a Gaussian with mean $N \mu$ and variance $N \sigma^2$, whatever the distribution of the $X_j$.

#### Question

When does it fail?

#### Answer

When the variance doesn't exist, as for the Cauchy distribution (sheet 3): the mean of $N$ Cauchy variables is again Cauchy, with the same width. And even when it holds, the Gaussian describes only the center, not the far tails (large deviations).

#### Links

- [Characteristic function](#spc:card/probability/characteristic-function)

</div>

<!-- Cards: §2 Equilibrium -->

<div class="spc-card" data-card="equilibrium/sharing" markdown="1">

$\Omega_1 \Omega_2$
{: .spc-pill-label}

### Two systems share energy

Script: §2.5 Equilibrium conditions · §2.11 Statistical deviation from average
{: .spc-script}

#### Question

Two isolated systems in thermal contact share $E = E_1 + E_2$. How likely is a value $E_1$, and which is the most likely one?

#### Answer

All microstates of the combined system are equally likely, so $p(E_1) \propto \Omega_1(E_1) \, \Omega_2(E - E_1)$. Maximizing its logarithm gives

$$
\pdv{S_1}{E_1} = \pdv{S_2}{E_2} \quad \Longleftrightarrow \quad T_1 = T_2
$$

#### Question

The plot shows two ideal gases of $N / 2$ atoms each. Where is the maximum, and why there?

#### Hint

For an ideal gas, $\Omega \propto E^{3 N / 2}$.

#### Answer

$\Omega_1 \Omega_2 \propto E_1^{3 N_1 / 2} E_2^{3 N_2 / 2}$ is maximal for $E_1 / N_1 = E_2 / N_2$: equal energy per atom, i.e. equal temperature, since $E = \frac{3}{2} N k_B T$. Here at $E_1 = E / 2$.

#### Question

What are the conditions if the systems also exchange volume or particles?

#### Answer

From $\mathrm{d} S = \frac{1}{T} \mathrm{d} E + \frac{p}{T} \mathrm{d} V - \frac{\mu}{T} \mathrm{d} N$: equal $p$ for volume exchange, equal $\mu$ for particle exchange (each together with equal $T$).

</div>

<div class="spc-card" data-card="equilibrium/width" markdown="1">

width
{: .spc-pill-label}

### How sharp is the maximum?

Script: §2.11 Statistical deviation from average
{: .spc-script}

#### Question

Expand $\ln (\Omega_1 \Omega_2)$ to second order around the maximum. How wide is the peak?

#### Answer

$$
\Omega = \bar{\Omega} \exp \left[ -\frac{3}{4} \left( \frac{\Delta E}{E} \right)^2 N^2 \left( \frac{1}{N_1} + \frac{1}{N_2} \right) \right]
$$

a Gaussian. For $N_1 = N_2 = N / 2$ this is $e^{-3 N (\Delta E / E)^2}$, so the relative width is $\sim 1 / \sqrt{N}$: ten times more atoms, a peak three times narrower, as in the plot.

#### Question

What does this mean for a macroscopic system?

#### Answer

For $N_i \sim 10^{22}$, a deviation $\Delta E / E = 10^{-10}$ is suppressed by $e^{-600}$, while $10^{-12}$ costs nothing. (These are the numbers of the table in the script; its text says $N_i = 10^{27}$, but the table fits $10^{22}$.) Fluctuations are unobservably small: the most probable macrostate is the only one we ever see.

#### Links

- The same $1 / \sqrt{N}$ for the canonical energy: [From microcanonical to canonical](#spc:card/equilibrium/boltzmann).

</div>

<div class="spc-card" data-card="equilibrium/postulate" markdown="1">

### The fundamental postulate

Script: §2.4 The fundamental postulate · §2.12 Foundation of the fundamental postulate
{: .spc-script}

#### Question

State the fundamental postulate.

#### Answer

In an isolated system in equilibrium, all microstates compatible with the macrostate $(E, V, N)$ are equally likely: $p = 1 / \Omega$, and $S = k_B \ln \Omega$.

#### Question

What does Liouville's theorem say, and why is it relevant here?

#### Hint

Think of many copies of the system as a fluid moving through phase space.

#### Answer

The phase-space density $\rho(q, p, t)$ stays constant along trajectories:

$$
\dv{\rho}{t} = \pdv{\rho}{t} + \{ \rho, \mathcal{H} \} = 0
$$

The Hamiltonian flow is incompressible (its divergence vanishes), so probability is carried along like an incompressible fluid.

#### Question

When is an ensemble stationary, and why does that point to a uniform $\rho$ on the energy shell?

#### Hint

Stationary means $\partial \rho / \partial t = 0$ at every point of phase space.

#### Answer

Then $\{ \rho, \mathcal{H} \} = 0$: $\rho$ is constant along every trajectory, for example any $\rho = \Phi(\mathcal{H})$ (Jeans' theorem: functions of conserved quantities). The microcanonical $\rho \propto \delta(E - \mathcal{H})$ is one. If $\mathcal{H}$ is the only conserved quantity that matters and trajectories explore the whole shell, $\rho$ must be uniform on it. The copies keep moving, but the density at each point stays put, like a steady flow.

#### Question

Is this a proof of the postulate?

#### Answer

No. Liouville and Jeans show that the microcanonical ensemble is consistent (stationary), not that a system gets there. That needs ergodicity or mixing, proven only for a few systems. In the end, the postulate is justified by its success, and by information theory: it is the least biased distribution for given $E$.

#### Links

- Maximum entropy: [Information entropy](#spc:card/probability/entropy).

</div>

<div class="spc-card" data-card="equilibrium/boltzmann" markdown="1">

### From microcanonical to canonical

Script: §3.1 Boltzmann distribution · §3.2 Free energy
{: .spc-script}

#### Question

A system is in contact with a large reservoir at temperature $T$. Derive the probability $p_i$ of a microstate $i$ with energy $E_i$.

#### Hint

System and reservoir together are isolated: count the reservoir's microstates.

#### Hint

Expand the reservoir entropy $S_\text{res}(E_\text{tot} - E_i)$ to first order in $E_i$.

#### Answer

$$
p_i \propto \Omega_\text{res}(E_\text{tot} - E_i) = e^{S_\text{res}(E_\text{tot} - E_i) / k_B} \approx e^{S_\text{res}(E_\text{tot}) / k_B} \, e^{-E_i / k_B T}
$$

so $p_i = e^{-\beta E_i} / Z$ with $Z = \sum_i e^{-\beta E_i}$. Higher orders vanish for a reservoir, since $\partial^2 S / \partial E^2 \propto 1 / C_\text{res} \to 0$.

#### Question

How large are the energy fluctuations?

#### Hint

Differentiate $\ln Z$ twice with respect to $\beta$.

#### Answer

$$
\sigma_E^2 = \partial_\beta^2 \ln Z = -\partial_\beta \langle E \rangle = k_B T^2 C
$$

Since $C$ and $\langle E \rangle$ are both $\propto N$, $\sigma_E / \langle E \rangle \propto 1 / \sqrt{N}$: canonical and microcanonical give the same thermodynamics. And $C \ge 0$.

#### Question

Why is $F = E - T S$ minimal in equilibrium?

#### Answer

The probability of an energy is $p(E) \propto \Omega(E) \, e^{-\beta E} = e^{-\beta (E - T S(E))}$: the most probable $E$ minimizes $F$. A compromise between low energy (wins at low $T$) and high entropy (wins at high $T$).

#### Links

- What to do with $Z$: [The canonical recipe](#spc:card/einstein/recipe).

</div>

<!-- Cards: Ideal gas -->

<div class="spc-card" data-card="ideal-gas/maxwell" markdown="1">

$f(v)$
{: .spc-pill-label}

### Maxwell distribution

Script: §3.3 Non-interacting systems (example: Maxwell distribution) · Sheet 4, Exercise A
{: .spc-script}

#### Question

What is the probability density $f(v)$ of the speed of one molecule in a classical gas?

#### Answer

$$
f(v) = 4 \pi \left( \frac{m}{2 \pi k_B T} \right)^{3/2} v^2 \, e^{-m v^2 / 2 k_B T}
$$

#### Question

Derive it in the canonical ensemble.

#### Hint

Integrate out all positions and all other momenta. What is left of $e^{-\beta \mathcal{H}}$?

#### Hint

Go to spherical coordinates in momentum space.

#### Answer

$e^{-\beta \mathcal{H}}$ factorizes, and integrating out everything but $\vec{p}_1$ leaves $e^{-\beta p^2 / 2m} \, \mathrm{d}^3 p = 4 \pi p^2 e^{-\beta p^2 / 2m} \, \mathrm{d} p$, normalized by $(2 \pi m k_B T)^{3/2}$. The interaction $V(\vec{q})$ depends only on positions and drops out: this holds for every classical gas, not only for the ideal one.

#### Question

Sheet 4: in the microcanonical ensemble with fixed $E$, how is one momentum component $p_x$ of one atom distributed?

#### Hint

Fixing $p_x$ leaves the other $3N - 1$ components on a sphere of radius $\sqrt{2 m E - p_x^2}$.

#### Answer

The area of that sphere is $\propto (2 m E - p_x^2)^{(3N - 2)/2} \propto \left( 1 - \frac{p_x^2}{2 m E} \right)^{(3N - 2)/2} \approx e^{-3 N p_x^2 / 4 m E}$, a Gaussian with variance $2 m E / 3 N = m k_B T$. Exactly the canonical result: one atom sees all the others as its reservoir.

</div>

<div class="spc-card" data-card="ideal-gas/maxwell-slow" markdown="1">

$v \to 0$
{: .spc-pill-label}

### Slow molecules

Script: §3.3 Non-interacting systems (example: Maxwell distribution)
{: .spc-script}

#### Question

The Boltzmann factor $e^{-m v^2 / 2 k_B T}$ is largest at $v = 0$. So why does $f(v)$ vanish there?

#### Answer

The distribution of each velocity component does peak at $0$. But only a thin shell $4 \pi v^2 \, \mathrm{d} v$ of velocity vectors has a speed near $v$: few states, so $f \propto v^2$ for small $v$. Number of states against Boltzmann factor, the same competition as in $\Omega(E) \, e^{-\beta E}$.

#### Question

What is the distribution of the kinetic energy $\epsilon = m v^2 / 2$?

#### Answer

$f(\epsilon) \propto \sqrt{\epsilon} \, e^{-\beta \epsilon}$. The $\sqrt{\epsilon}$ is the density of states of a free particle in 3D, the same as for the Fermi and Bose fluids.

#### Links

- $D(\epsilon) \propto \sqrt{\epsilon}$ again: [Ideal Fermi fluid](#spc:card/fermi/sea).

</div>

<div class="spc-card" data-card="ideal-gas/maxwell-peak" markdown="1">

maximum
{: .spc-pill-label}

### Typical speeds

Script: §3.3 Non-interacting systems (example: Maxwell distribution)
{: .spc-script}

#### Question

Where is the maximum of $f(v)$?

#### Hint

Maximize $\ln f = 2 \ln v - m v^2 / 2 k_B T + \text{const}$.

#### Answer

$\frac{2}{v} - \frac{m v}{k_B T} = 0$, so $v_\text{max} = \sqrt{2 k_B T / m}$, at $\sqrt{2}$ on this axis.

#### Question

Compare with $\langle v \rangle$ and $\sqrt{\langle v^2 \rangle}$.

#### Answer

$\langle v \rangle = \sqrt{8 k_B T / \pi m} \approx 1.60 \sqrt{k_B T / m}$ and, from equipartition $\langle m v^2 / 2 \rangle = \frac{3}{2} k_B T$, $\sqrt{\langle v^2 \rangle} = \sqrt{3 k_B T / m} \approx 1.73 \sqrt{k_B T / m}$. The long tail pushes both above $v_\text{max}$.

#### Question

How fast are the molecules of air at room temperature?

#### Answer

With $m = 32 \, \mathrm{u}$ for oxygen and $k_B T \approx 4 \cdot 10^{-21} \, \mathrm{J}$: $v_\text{max} \approx 400 \, \mathrm{m/s}$, about the speed of sound. But with a mean free path of $10^{-7} \, \mathrm{m}$, they don't get far.

</div>

<div class="spc-card" data-card="ideal-gas/states" markdown="1">

### Equations of state

Script: §2.6 Equations of state for ideal gas · §3.3 Non-interacting systems · §4.4 Ideal gas
{: .spc-script}

#### Question

Write down the entropy $S(E, V, N)$ of the ideal gas.

#### Answer

$$
S = N k_B \left[ \ln \frac{V}{N \lambda^3} + \frac{5}{2} \right],
\qquad \lambda = \left( \frac{3 h^2 N}{4 \pi m E} \right)^{1/2}
$$

the Sackur–Tetrode equation, with the thermal wavelength written in terms of $E$.

#### Question

Derive $E(T)$, $p(T, V)$ and $\mu$ from it.

#### Hint

$\mathrm{d} S = \frac{1}{T} \mathrm{d} E + \frac{p}{T} \mathrm{d} V - \frac{\mu}{T} \mathrm{d} N$

#### Answer

- $\frac{1}{T} = \pdv{S}{E} = \frac{3 N k_B}{2 E}$, so $E = \frac{3}{2} N k_B T$ (caloric).
- $\frac{p}{T} = \pdv{S}{V} = \frac{N k_B}{V}$, so $p V = N k_B T$ (thermal).
- $-\frac{\mu}{T} = \pdv{S}{N}$ gives $\mu = k_B T \ln (\rho \lambda^3)$ with $\rho = N / V$ and $\lambda = h / \sqrt{2 \pi m k_B T}$.

#### Question

Why is $\mu$ of air negative, and what does $\rho \lambda^3 \ll 1$ mean?

#### Answer

For nitrogen at room temperature, $\lambda \approx 0.2 \, \text{Å}$ and $\rho \lambda^3 \sim 10^{-7}$, so $\mu \approx -16 \, k_B T$: adding a particle gains much more entropy than it costs. $\rho \lambda^3 \ll 1$ means that the mean distance between particles is much larger than their thermal wavelength: the classical regime. Quantum effects start at $\rho \lambda^3 \sim 1$.

#### Question

Check the result in the canonical ensemble.

#### Answer

$Z = \frac{1}{N!} (V / \lambda^3)^N$ gives $F = -N k_B T \left[ \ln \frac{V}{N \lambda^3} + 1 \right]$, then $p = -\partial F / \partial V$ and $S = -\partial F / \partial T$ as above. Grandcanonically, $Z_G = e^{z V / \lambda^3}$ with $z = e^{\beta \mu}$, so $\langle N \rangle = z V / \lambda^3$: the same $\mu$.

#### Links

- Where the classical regime ends: [Classical limit](#spc:card/bose/classical-limit).

</div>

<div class="spc-card" data-card="ideal-gas/gibbs" markdown="1">

### Gibbs factor and mixing

Script: §2.6 Equations of state for ideal gas · §3.3 Non-interacting systems · §4.6 Chemical reactions (mixtures) · Sheet 4, Exercise 1 · Sheet 4, Exercise A
{: .spc-script}

#### Question

Sheet 4: compute the entropy without the factor $1 / N!$. Why can't it be right?

#### Hint

Double $E$, $V$ and $N$. An extensive quantity doubles.

#### Answer

$S = N k_B \left[ \ln \frac{V}{\lambda^3} + \frac{3}{2} \right]$ has $\ln V$ instead of $\ln (V / N)$, so $S(2E, 2V, 2N) = 2 S + 2 N k_B \ln 2$: not extensive. Pulling out a wall between two halves of the same gas would raise the entropy (Gibbs paradox). Identical particles must not be counted as different: permuting them gives the same microstate.

#### Question

Sheet 4: a box holds $N_1$ atoms of mass $m_1$ and $N_2$ of mass $m_2$, with the total energy $E$. What is $\Omega(E, V, N_1, N_2)$?

#### Hint

Rescale the momenta, $\vec{p} = \sqrt{m_i} \, \vec{u}$, so that the energy surface is a sphere again.

#### Answer

In the new variables, $E = \frac{1}{2} \sum \vec{u}^2$ is a sphere of radius $\sqrt{2 E}$ in $3N$ dimensions, $N = N_1 + N_2$, and each momentum component brings a factor $\sqrt{m_i}$:

$$
\Omega = \frac{V^N}{h^{3N} N_1! \, N_2!} \; m_1^{3 N_1 / 2} \, m_2^{3 N_2 / 2} \; \frac{(2 \pi E)^{3N / 2}}{(3N / 2)!}
$$

Only atoms of the same species are indistinguishable, so $N_1! \, N_2!$ and not $N!$. As usual, for large $N$ the thin shell counts like the whole ball.

#### Question

Sheet 4: split $S$ into an ideal gas of $N$ particles of one mass $m$ and a rest. What is the rest?

#### Hint

Multiply and divide $\Omega$ by $N!$ and by $m^{3N / 2}$.

#### Answer

With $x_i = N_i / N$:

$$
\begin{aligned}
S = {} & S_\text{id}(E, V, N; m) - N k_B \sum_i x_i \ln x_i \\
& + \frac{3}{2} N k_B \sum_i x_i \ln \frac{m_i}{m}
\end{aligned}
$$

The rest has two terms, and both depend on the composition. The first is the mixing entropy, from $\frac{N!}{N_1! \, N_2!}$. The second still contains the masses, but it is only a constant per atom of each species: it drops out of $T$, $p$ and the entropy of mixing. The sheet takes the reduced mass $m = \frac{m_1 m_2}{m_1 + m_2}$ (and calls it $\mu$), but any $m$ would do, since $S$ itself doesn't depend on it.

#### Question

Sheet 4: what is the pressure of the mixture?

#### Answer

$p = (N_1 + N_2) \, k_B T / V = p_1 + p_2$ (Dalton): each species pushes as if it were alone. The masses don't enter, they only show up in $S$ and in the chemical potentials.

#### Question

Two different gases, $N_1$ and $N_2$ atoms at the same $T$ and $p$, mix. How does the entropy change?

#### Hint

Each species expands from its own volume $V_i$ into $V = V_1 + V_2$, with $V_i / V = x_i = N_i / N$.

#### Answer

$$
\Delta S = -N k_B \left( x_1 \ln x_1 + x_2 \ln x_2 \right) > 0
$$

For identical gases there is nothing to mix, and with the $1 / N!$ the entropy indeed doesn't change.

#### Links

- The mixing entropy is the Shannon entropy of the species label: [Information entropy](#spc:card/probability/entropy).

</div>

<!-- Cards: Two-state system -->

<div class="spc-card" data-card="two-state/energy-curve" markdown="1">

$E(T)$
{: .spc-pill-label}

### Mean energy $E(T)$

Script: §2.7 Two-state system · §3.3 Non-interacting systems
{: .spc-script}

#### Question

$N$ atoms with a ground state at $0$ and an excited state at $\epsilon$. What is their mean energy $E(T)$?

#### Answer

$$
E = \frac{N \epsilon}{e^{\epsilon / k_B T} + 1}
$$

#### Question

Derive it in the canonical ensemble.

#### Answer

$z = 1 + e^{-\beta \epsilon}$ and $Z = z^N$, so

$$
E = -\partial_\beta \ln Z = \frac{N \epsilon \, e^{-\beta \epsilon}}{1 + e^{-\beta \epsilon}} = \frac{N \epsilon}{e^{\beta \epsilon} + 1}
$$

#### Question

And in the microcanonical ensemble?

#### Hint

At fixed $E$, how many atoms are excited, and in how many ways can you choose them?

#### Answer

$N_\epsilon = E / \epsilon$ atoms are excited, $\Omega = \binom{N}{N_\epsilon}$. Stirling gives $S(E)$ ([Entropy](#spc:card/two-state/entropy)), and

$$
\frac{1}{T} = \pdv{S}{E} = \frac{k_B}{\epsilon} \ln \left( \frac{N \epsilon}{E} - 1 \right)
$$

Solved for $E$: the same result.

#### Question

$1 / (e^x + 1)$ is the Fermi function. A coincidence?

#### Answer

No: every atom is a level that is either empty or occupied. That's a fermionic state with $\mu = 0$, and the same structure appears for molecules adsorbed on a surface.

#### Links

- [Fermi edge](#spc:card/fermi/edge) · [Langmuir isotherm](#spc:card/grand-canonical/langmuir)

</div>

<div class="spc-card" data-card="two-state/energy-low" markdown="1">

$T \to 0$
{: .spc-pill-label}

### Ground state ($T \to 0$)

Script: §2.7 Two-state system · §3.3 Non-interacting systems
{: .spc-script}

#### Question

How does $E$ behave for $k_B T \ll \epsilon$?

#### Answer

$E \approx N \epsilon \, e^{-\epsilon / k_B T} \to 0$, exponentially. All atoms sit in the ground state: $p_0 = 1 / z \to 1$, $p_\epsilon = e^{-\beta \epsilon} / z \to 0$. At low temperature, energy wins.

</div>

<div class="spc-card" data-card="two-state/energy-high" markdown="1">

$T \to \infty$
{: .spc-pill-label}

### Half filled ($T \to \infty$)

Script: §2.7 Two-state system · §3.4 Equipartition theorem
{: .spc-script}

#### Question

What is the limit of $E$ for $T \to \infty$? Why not $N \epsilon$?

#### Answer

$E \to N \epsilon / 2$: both states are equally likely. At high temperature entropy wins, and the entropy is largest for equal occupation. Heating alone can never excite more than half of the atoms.

#### Question

Why no equipartition, as for the Einstein solid, where $E \to N k_B T$?

#### Answer

There are no quadratic terms in the energy, and the spectrum is bounded: two levels can only store $N \epsilon$.

#### Question

What if you put more than $N \epsilon / 2$ into the isolated system?

#### Answer

That's allowed microcanonically (population inversion), but then $\partial S / \partial E < 0$: a negative temperature. $T$ jumps from $+\infty$ to $-\infty$ at $E = N \epsilon / 2$.

#### Links

- [Negative temperature](#spc:card/two-state/negative-temperature) · [Einstein solid at high $T$](#spc:card/einstein/energy-high)

</div>

<div class="spc-card" data-card="two-state/heat-low" markdown="1">

$T \to 0$
{: .spc-pill-label}

### Exponential rise

Script: §2.7 Two-state system
{: .spc-script}

#### Question

How does $C$ behave for $k_B T \ll \epsilon$?

#### Answer

$$
C \approx N k_B \left( \frac{\epsilon}{k_B T} \right)^2 e^{-\epsilon / k_B T}
$$

#### Question

Where else have you seen this?

#### Answer

Everywhere there is a gap $\Delta$ above the ground state: $C \approx g N k_B (\Delta / k_B T)^2 e^{-\Delta / k_B T}$, with the degeneracy $g$ of the first excited level. Einstein solid ($g = 1$), rigid rotator ($g = 3$, sheet 6), vibrations of molecules. At low $T$ only the two lowest levels matter.

#### Links

- [Einstein solid, freezing out](#spc:card/einstein/heat-low) · [Rigid rotator at low $T$](#spc:card/molecular-gases/rotor-low)

</div>

<div class="spc-card" data-card="two-state/heat-peak" markdown="1">

peak
{: .spc-pill-label}

### Schottky hump

Script: §2.7 Two-state system
{: .spc-script}

#### Question

Write down $C(T)$. Where is its maximum?

#### Hint

With $x = \epsilon / k_B T$, set the derivative of $x^2 / \cosh^2(x/2)$ to zero.

#### Answer

$$
C = N k_B \frac{x^2 e^x}{(e^x + 1)^2} = N k_B \frac{x^2}{(e^{x/2} + e^{-x/2})^2},
\qquad x = \frac{\epsilon}{k_B T}
$$

The maximum is at $x \tanh(x / 2) = 2$, so $x \approx 2.40$: $k_B T \approx 0.42 \, \epsilon$, where $C \approx 0.44 \, N k_B$.

#### Question

Why a hump, when the Einstein solid has a plateau?

#### Answer

Two levels store at most $N \epsilon / 2$ in thermal equilibrium, so $\int C \, \mathrm{d} T = N \epsilon / 2$ is finite and $C$ must drop again. The oscillator ladder never runs out of levels. In the formula, only a sign differs: $(e^x + 1)^2$ here, $(e^x - 1)^2$ for the oscillator.

#### Question

What is it good for in experiments?

#### Answer

A Schottky anomaly on top of the phonon background reveals two low-lying levels, e.g. of spins in a magnetic field: its position gives $\epsilon$, its area the number of such systems.

</div>

<div class="spc-card" data-card="two-state/heat-high" markdown="1">

$k_B T \gg \epsilon$
{: .spc-pill-label}

### Decay at high temperatures

Script: §2.7 Two-state system
{: .spc-script}

#### Question

How does $C$ decay for $k_B T \gg \epsilon$, and why?

#### Hint

Expand $E = N \epsilon / (e^x + 1)$ for small $x$.

#### Answer

$E \approx N \epsilon \left( \frac{1}{2} - \frac{x}{4} \right)$, so

$$
C \approx \frac{N k_B}{4} \left( \frac{\epsilon}{k_B T} \right)^2 \propto \frac{1}{T^2}
$$

Both levels are almost equally occupied, and more heat barely changes that.

</div>

<div class="spc-card" data-card="two-state/entropy" markdown="1">

$S(E)$
{: .spc-pill-label}

### Entropy $S(E)$

Script: §2.7 Two-state system · §1.14 Information entropy
{: .spc-script}

#### Question

What is the entropy $S(E)$ of $N$ two-state atoms?

#### Answer

$$
S = -N k_B \left[ \rho \ln \rho + (1 - \rho) \ln (1 - \rho) \right], \qquad \rho = \frac{E}{N \epsilon}
$$

#### Question

Derive it.

#### Hint

$\Omega = \frac{N!}{N_\epsilon! \, (N - N_\epsilon)!}$ and Stirling, $\ln n! \approx n \ln n - n$.

#### Answer

The $-n$ terms cancel, and $N \ln N = N_\epsilon \ln N + (N - N_\epsilon) \ln N$ combines with the rest to

$$
\ln \Omega \approx -N_\epsilon \ln \frac{N_\epsilon}{N} - (N - N_\epsilon) \ln \left( 1 - \frac{N_\epsilon}{N} \right)
$$

#### Question

Where else does this function appear?

#### Answer

It is Shannon's entropy of a coin with $p = \rho$: every atom is a binary choice. The same function describes the 1D polymer with $\rho_\pm = \frac{1}{2} (1 \pm L / L_0)$, [atoms on a lattice](#spc:card/two-state/lattice) and the entropy of mixing. Its maximum is $k_B \ln 2$ per atom, at $\rho = \frac{1}{2}$.

#### Question

How do you read the temperature off the plot?

#### Answer

$1 / T = \partial S / \partial E$ is the slope: infinitely steep at $E = 0$ ($T \to 0^+$), flat at the maximum ($T = \infty$), negative beyond.

#### Links

- [Entropy of a chain](#spc:card/polymer/entropy) · [Information entropy](#spc:card/probability/entropy)

</div>

<div class="spc-card" data-card="two-state/negative-temperature" markdown="1">

$E > N \epsilon / 2$
{: .spc-pill-label}

### Negative temperature

Script: §2.7 Two-state system
{: .spc-script}

#### Question

What is the temperature for $E > N \epsilon / 2$?

#### Answer

$1 / T = \partial S / \partial E < 0$, so $T < 0$. Formally, $\frac{1}{T} = \frac{k_B}{\epsilon} \ln \left( \frac{N \epsilon}{E} - 1 \right) < 0$, and $T \to 0^-$ as $E \to N \epsilon$.

#### Question

Is a system at negative temperature colder or hotter than one at positive temperature?

#### Hint

Bring the two into contact. Which way must energy flow to raise the total entropy?

#### Answer

Hotter. Giving energy away raises its entropy (negative slope), and the partner's too. The natural variable is $\beta = 1 / k_B T$: from $+\infty$ (coldest) through $0$ to $-\infty$ (hottest). Realized for nuclear spins and in lasers (population inversion).

#### Question

Why is that impossible for an ideal gas or the Einstein solid?

#### Answer

Their spectra are unbounded: $\Omega(E)$ grows forever, so $\partial S / \partial E > 0$. A negative temperature needs an upper bound on the energy.

</div>

<div class="spc-card" data-card="two-state/pressure" markdown="1">

### Pressure of a two-state system

Script: §2.7 Two-state system · Sheet 5, Exercise B
{: .spc-script}

#### Question

Sheet 5: let the excitation energy depend on the volume per atom, $\epsilon = a / v^\gamma$ with $v = V / N$. What does that change?

#### Answer

$S$ now depends on $V$ through $\epsilon$: $S(E, V, N) = S(\rho)$ with $\rho = E / N \epsilon(V)$. So the system has a pressure $p = T \, \partial S / \partial V \vert_{E, N}$.

#### Question

Compute $p(v, T)$.

#### Hint

Microcanonically: chain rule through $\rho$, with $S'(\rho) = N k_B \ln \frac{1 - \rho}{\rho} = N k_B \frac{\epsilon}{k_B T}$.

#### Hint

Or canonically: $F = -N k_B T \ln (1 + e^{-\beta \epsilon})$ and $p = -\partial F / \partial V$.

#### Answer

$p = N \langle n \rangle \left( -\pdv{\epsilon}{V} \right)$ with $\langle n \rangle = 1 / (e^{\beta \epsilon} + 1)$ and $\pdv{\epsilon}{V} = -\gamma \frac{\epsilon}{V}$:

$$
p = \gamma \frac{E}{V} = \frac{\gamma a}{v^{\gamma + 1}} \, \frac{1}{e^{a / v^\gamma k_B T} + 1}
$$

#### Question

Interpret the result.

#### Answer

Only excited atoms push: they lower their energy when the volume grows. For $T \to \infty$, half of them are excited, for $T \to 0$ the pressure vanishes exponentially. In general, if all levels scale like $V^{-s}$, then $p = s E / V$: $s = \frac{2}{3}$ for the ideal gas, $\frac{1}{3}$ for photons, $\gamma$ here.

#### Links

- [Radiation pressure](#spc:card/black-body/pressure) · [Fermi pressure](#spc:card/fermi/pressure)

</div>

<div class="spc-card" data-card="two-state/lattice" markdown="1">

### Atoms on a lattice

Script: §2.5 Equilibrium conditions (exchange of particle number) · §2.7 Two-state system · Sheet 4, Exercise B
{: .spc-script}

#### Question

Sheet 4: $N$ atoms sit on a lattice with $N_0$ sites, at most one per site and without interaction. What is the entropy for $1 \ll N \ll N_0$?

#### Hint

Each site is a two-state system: empty or occupied.

#### Answer

$\Omega = \binom{N_0}{N}$, so with Stirling and $c = N / N_0$

$$
\begin{aligned}
S &= -N_0 k_B \left[ c \ln c + (1 - c) \ln (1 - c) \right] \\
&\approx N k_B \left( \ln \frac{N_0}{N} + 1 \right)
\end{aligned}
$$

#### Question

And the chemical potential?

#### Hint

$\frac{\mu}{T} = -\pdv{S}{N}$. There is no energy involved.

#### Answer

$$
\mu = k_B T \ln \frac{N}{N_0 - N} \approx k_B T \ln \frac{N}{N_0}
$$

Negative for a dilute lattice: a further atom costs no energy, but gains entropy, since it has many free sites to choose from. At $N = N_0 / 2$ the entropy is maximal and $\mu = 0$, and for $N \to N_0$, $\mu \to \infty$: there is no room left.

#### Question

Where have you seen this $\mu$ before?

#### Answer

- For the ideal gas, $\mu = k_B T \ln (\rho \lambda^3)$: the same logarithm of a filling fraction, where the "sites" are cells of size $\lambda^3$.
- Solved for the filling, $\frac{N}{N_0} = \frac{1}{e^{-\beta \mu} + 1}$: the Langmuir isotherm (or Fermi function) with $\epsilon = 0$. "At most one per site" acts like the Pauli principle.

#### Links

- [Entropy $S(E)$](#spc:card/two-state/entropy) · [Equations of state](#spc:card/ideal-gas/states) · [Langmuir isotherm](#spc:card/grand-canonical/langmuir)

</div>

<!-- Cards: Entropic elasticity -->

<div class="spc-card" data-card="polymer/curve" markdown="1">

$L(F)$
{: .spc-pill-label}

### Force–extension curve

Script: §2.10 Entropic elasticity of polymers · Sheet 6, Exercise A
{: .spc-script}

#### Question

A 1D chain of $N$ segments of length $a$, each pointing left or right, is pulled with a force $F$. What is its mean length $L$?

#### Answer

$$
L = N a \tanh \frac{F a}{k_B T}
$$

#### Question

Sheet 6: derive it in the canonical ensemble.

#### Hint

A configuration with length $X = \sum_i x_i$ has the energy $-F X$. The segments are independent.

#### Answer

$z = e^{\beta F a} + e^{-\beta F a} = 2 \cosh (\beta F a)$ and $Z = z^N$, so

$$
L = \frac{1}{\beta} \pdv{\ln Z}{F} = N a \tanh (\beta F a)
$$

#### Question

Does it agree with the microcanonical result $F(L)$?

#### Answer

Yes: $-F / T = \partial S / \partial L$ gives $F = \frac{k_B T}{2a} \ln \frac{1 + x}{1 - x} = \frac{k_B T}{a} \operatorname{artanh} x$ with $x = L / N a$, the inverse of the $\tanh$.

</div>

<div class="spc-card" data-card="polymer/spring" markdown="1">

$F a \ll k_B T$
{: .spc-pill-label}

### Entropic spring

Script: §2.10 Entropic elasticity of polymers · Sheet 5, Exercise 1.5 · Sheet 6, Exercise A
{: .spc-script}

#### Question

How does the chain respond to a small force?

#### Answer

Linearly: $L \approx N a^2 F / k_B T$, i.e. $F = k L$ with the entropic spring constant

$$
k = \frac{k_B T}{N a^2}
$$

#### Question

$k$ grows with $T$. What does that mean for a rubber band, and how is that unusual?

#### Answer

Heated under a fixed load, it contracts, while most materials (like a gas) expand. The force is purely entropic: stretching reduces the number of configurations, and the cost $-T \Delta S$ grows with $T$.

#### Question

How is this a random walk?

#### Answer

Without force the chain is a random walk of $N$ steps, so $\langle L^2 \rangle = N a^2$ and $k = k_B T / \langle L^2 \rangle$. The free energy $F(L) = -T S(L) \approx k_B T L^2 / 2 N a^2$ is the logarithm of the Gaussian end-to-end distribution.

#### Links

- [Random walk](#spc:card/probability/walk) · [2D version with confinement](#spc:card/polymer/bundle)

</div>

<div class="spc-card" data-card="polymer/stretched" markdown="1">

$F a \gg k_B T$
{: .spc-pill-label}

### Fully stretched

Script: §2.10 Entropic elasticity of polymers
{: .spc-script}

#### Question

What happens for large forces, and how fast?

#### Answer

$L \to N a$, the contour length, exponentially: $L \approx N a \left( 1 - 2 e^{-2 F a / k_B T} \right)$. Every segment pointing backwards costs $2 F a$, a gap, so such segments freeze out.

#### Question

What is the entropy there?

#### Answer

Zero: only one configuration is left. A real polymer would now stretch its bonds, which the model's rigid segments can't.

</div>

<div class="spc-card" data-card="polymer/entropy" markdown="1">

### Entropy of a chain

Script: §2.10 Entropic elasticity of polymers
{: .spc-script}

#### Question

A 1D chain has $N_+$ segments to the right and $N_-$ to the left. What is its entropy as a function of the projected length $L$?

#### Answer

$N_\pm = \frac{1}{2} (N \pm L / a)$ and $\Omega = \frac{N!}{N_+! \, N_-!}$, so with Stirling

$$
S = -N k_B \left( \rho_+ \ln \rho_+ + \rho_- \ln \rho_- \right), \qquad \rho_\pm = \frac{1}{2} \left( 1 \pm \frac{L}{L_0} \right)
$$

with the contour length $L_0 = N a$.

#### Question

The chain has no energy, so $1 / T = \partial S / \partial E$ is useless. How do you get a force?

#### Answer

From the variable conjugate to $L$: $-\frac{F}{T} = \pdv{S}{L}$. With $x = L / L_0$:

$$
F = \frac{k_B T}{2 a} \ln \frac{1 + x}{1 - x} \approx \frac{k_B T}{N a^2} L
$$

$S$ is maximal at $L = 0$ (the coil), so the force pulls back.

#### Links

- Same function, different physics: [Two-state entropy](#spc:card/two-state/entropy).

</div>

<div class="spc-card" data-card="polymer/bundle" markdown="1">

### Polymer bundle

Script: §2.10 Entropic elasticity of polymers · Sheet 5, Exercise 1
{: .spc-script}

#### Question

Sheet 5: a 2D chain: segments point in $\pm x$ or $\pm y$, and each $y$ segment costs an energy $\epsilon$ (confinement). Find $L_x$ for a force $F_x$.

#### Hint

The sheet takes the microcanonical route (next question). The canonical one is two lines: each segment has the energies $-F_x a$, $+F_x a$, $\epsilon$ and $\epsilon$.

#### Answer

$z = e^{\beta F_x a} + e^{-\beta F_x a} + 2 e^{-\beta \epsilon} = 2 \left[ \cosh (\beta F_x a) + e^{-\beta \epsilon} \right]$, so

$$
L_x = \frac{N}{\beta} \pdv{\ln z}{F_x} = N a \frac{\sinh (\beta F_x a)}{\cosh (\beta F_x a) + e^{-\beta \epsilon}}
$$

the result of the sheet after eliminating $E / \epsilon$.

#### Question

Sheet 5: now microcanonically: what is $S(E, N, L_x, L_y)$?

#### Hint

Four kinds of segments, $N_x^\pm$ and $N_y^\pm$, and four constraints: $N$, $L_x$, $L_y$ and $E$.

#### Answer

$E / \epsilon$ segments point along $y$, the others along $x$:

$$
N_x^\pm = \frac{1}{2} \left( N - \frac{E}{\epsilon} \pm \frac{L_x}{a} \right)
$$

$$
N_y^\pm = \frac{1}{2} \left( \frac{E}{\epsilon} \pm \frac{L_y}{a} \right)
$$

and $\Omega = \frac{N!}{N_x^+! \, N_x^-! \, N_y^+! \, N_y^-!}$ gives $S = -k_B \sum_i N_i \ln \frac{N_i}{N}$ over the four kinds.

#### Question

Sheet 5: set $L_y = 0$. What are the two equations of state, and how do you eliminate $E / \epsilon$?

#### Hint

$\frac{F_x}{T} = -\pdv{S}{L_x}$ and $\frac{1}{T} = \pdv{S}{E}$. Keep the $N_i$ in the logarithms as long as you can.

#### Answer

The mechanical and the thermal one:

$$
\frac{F_x}{T} = \frac{k_B}{2a} \ln \frac{N_x^+}{N_x^-}
= \frac{k_B}{2a} \ln \frac{N - E / \epsilon + L_x / a}{N - E / \epsilon - L_x / a}
$$

$$
\frac{1}{T} = \frac{k_B}{2 \epsilon} \ln \frac{N_x^+ N_x^-}{N_y^+ N_y^-}
= \frac{k_B}{2 \epsilon} \ln \frac{(N - \frac{E}{\epsilon})^2 - (\frac{L_x}{a})^2}{(E / \epsilon)^2}
$$

With $N_y^+ = N_y^-$, they combine to $N_x^\pm = N_y^+ \, e^{\beta \epsilon} e^{\pm \beta F_x a}$: just Boltzmann factors. In the ratio $\frac{L_x}{N a} = \frac{N_x^+ - N_x^-}{N_x^+ + N_x^- + 2 N_y^+}$, the unknown $N_y^+$ cancels, and the canonical result is back.

#### Question

What is the entropic spring constant?

#### Answer

For small forces, $L_x \approx \frac{N a^2 F_x}{k_B T (1 + e^{-\beta \epsilon})}$, so

$$
k = \frac{k_B T}{N a^2} \left( 1 + e^{-\epsilon / k_B T} \right)
$$

#### Question

Check the limits $\epsilon \to \infty$ and $\epsilon \to 0$.

#### Answer

$\epsilon \to \infty$: the $y$ segments freeze out, and $k = k_B T / N a^2$ is the 1D chain. $\epsilon \to 0$: $k$ doubles, since on average only half of the segments lie along $x$. Confinement makes the chain softer along the channel.

</div>

<!-- Cards: Zipper and paramagnet -->

<div class="spc-card" data-card="toy-models/zipper-curve" markdown="1">

$\langle n \rangle$
{: .spc-pill-label}

### Molecular zipper

Script: §3.1 Boltzmann distribution · Sheet 6, Exercise C
{: .spc-script}

#### Question

Sheet 6: a zipper has $N$ units, each closed (energy $0$) or open (energy $\epsilon > 0$). It opens only from the left: a unit can open only if all units to its left are open. What is the partition sum?

#### Hint

How many microstates have exactly $n$ open units?

#### Answer

Just one: the first $n$ units are open. So there are only $N + 1$ states, with energies $n \epsilon$, and with $q = e^{-\beta \epsilon}$

$$
Z = \sum_{n = 0}^N q^n = \frac{1 - q^{N + 1}}{1 - q}
$$

#### Question

Why is it not $Z = z^N$ with $z = 1 + e^{-\beta \epsilon}$?

#### Answer

That holds for independent units, with $\binom{N}{n}$ states for $n$ open ones: the two-state system. Here the units are coupled by the rule, although no interaction shows up in the energy.

#### Question

What is the mean number of open units?

#### Hint

$\langle n \rangle = -\frac{1}{\epsilon} \pdv{\ln Z}{\beta} = q \pdv{\ln Z}{q}$

#### Answer

$$
\langle n \rangle = \frac{1}{e^{\beta \epsilon} - 1} - \frac{N + 1}{e^{(N + 1) \beta \epsilon} - 1}
$$

#### Question

The dashed curve is $N \to \infty$. Where do you know it from?

#### Answer

The second term vanishes, and $\langle n \rangle = \frac{1}{e^{\beta \epsilon} - 1}$: the infinite zipper has the levels $n \epsilon$ of a harmonic oscillator, so open units are counted like its quanta. The finite zipper is an oscillator with a highest level.

#### Links

- [Mean energy of an oscillator](#spc:card/einstein/energy-curve) · [Two-state system](#spc:card/two-state/energy-curve)

</div>

<div class="spc-card" data-card="toy-models/zipper-low" markdown="1">

$k_B T \ll \epsilon$
{: .spc-pill-label}

### A closed zipper

Script: §3.1 Boltzmann distribution · Sheet 6, Exercise C
{: .spc-script}

#### Question

Sheet 6: what is $\langle n \rangle$ for $\beta \epsilon \gg 1$?

#### Answer

$\langle n \rangle \approx e^{-\beta \epsilon} \ll 1$. The zipper is closed, and only its first unit opens now and then.

#### Question

It doesn't depend on $N$. Why, and how would that be for independent units?

#### Answer

Only the unit at the end can open first, however long the zipper is. With $N$ independent units, each of them could, and $\langle n \rangle \approx N e^{-\beta \epsilon}$.

</div>

<div class="spc-card" data-card="toy-models/zipper-high" markdown="1">

$k_B T \gg N \epsilon$
{: .spc-pill-label}

### A hot zipper

Script: §3.1 Boltzmann distribution · Sheet 6, Exercise C
{: .spc-script}

#### Question

Where does $\langle n \rangle$ go for $T \to \infty$?

#### Answer

To $N / 2$: all $N + 1$ states become equally likely, so $\langle n \rangle$ is the mean of $0, 1, \dots, N$. The curve in the plot is for $N = 10$.

#### Question

Two-state atoms also end at $N / 2$ excited ones. Is it the same state?

#### Answer

No, only the mean is the same. The zipper has the entropy $k_B \ln (N + 1)$, and $n$ is spread evenly from $0$ to $N$. The atoms have $N k_B \ln 2$, and their $n$ is sharply peaked at $N / 2$.

#### Links

- [Half filled](#spc:card/two-state/energy-high)

</div>

<div class="spc-card" data-card="toy-models/paramagnet-curve" markdown="1">

$\langle M \rangle$
{: .spc-pill-label}

### Classical paramagnet

Script: §3.3 Non-interacting systems · Sheet 10, Exercise B
{: .spc-script}

#### Question

Sheet 10: $N$ classical magnetic moments $\mu$ can point in any direction, with $\mathcal{H} = -h M$ and $M = \mu \sum_i \cos \theta_i$ in a field $h$. What is the partition sum?

#### Hint

The moments are independent. Integrate over the solid angle, $\mathrm{d} \Omega = 2 \pi \, \mathrm{d} (\cos \theta)$.

#### Answer

With $x = \beta \mu h$, one moment has

$$
z = 2 \pi \int_{-1}^1 e^{x \cos \theta} \, \mathrm{d} (\cos \theta) = 4 \pi \, \frac{\sinh x}{x}
$$

and $Z = z^N$.

#### Question

And the mean magnetization?

#### Hint

$h$ and $M$ are conjugate, so $\langle M \rangle = \frac{1}{\beta} \pdv{\ln Z}{h}$.

#### Answer

$$
\langle M \rangle = N \mu \left( \coth x - \frac{1}{x} \right), \qquad x = \frac{\mu h}{k_B T}
$$

the Langevin function. Only the ratio of the magnetic energy to the thermal energy matters: the field aligns the moments, thermal motion disorders them.

#### Question

Where else does the same calculation appear?

#### Answer

For a freely jointed polymer chain in 3D: segments of length $a$ pulled by a force $F$ have the energy $-F a \cos \theta$, so $L = N a \left( \coth x - \frac{1}{x} \right)$ with $x = F a / k_B T$. If only two directions are allowed, both problems give $\tanh x$: the 1D polymer and the spin $\frac{1}{2}$.

#### Links

- [Force–extension curve](#spc:card/polymer/curve)
- With an interaction between the moments, they can order even without a field: [Ising model](#spc:group/ising).

</div>

<div class="spc-card" data-card="toy-models/paramagnet-weak" markdown="1">

$\mu h \ll k_B T$
{: .spc-pill-label}

### Weak field, high temperature

Script: §3.3 Non-interacting systems · Sheet 10, Exercise B
{: .spc-script}

#### Question

Sheet 10: how does the magnetization depend on $h$ and $T$ for a weak field or a high temperature?

#### Hint

$\coth x = \frac{1}{x} + \frac{x}{3} - \dots$

#### Answer

$$
\langle M \rangle \approx \frac{N \mu^2}{3 k_B T} \, h
$$

Linear in the field, with the susceptibility $\chi = \pdv{\langle M \rangle}{h} \propto \frac{1}{T}$: Curie's law.

#### Question

Where does the $\frac{1}{3}$ come from?

#### Answer

From the average over all directions, $\langle \cos^2 \theta \rangle = \frac{1}{3}$. The response is the fluctuation without a field, $\chi = \beta \, \langle M^2 \rangle = \beta N \mu^2 \langle \cos^2 \theta \rangle$. A spin $\frac{1}{2}$ points only up or down, which gives $1$ instead of $\frac{1}{3}$.

#### Links

- Also linear, with a response $\propto 1 / T$: [Entropic spring](#spc:card/polymer/spring).

</div>

<div class="spc-card" data-card="toy-models/paramagnet-strong" markdown="1">

$\mu h \gg k_B T$
{: .spc-pill-label}

### Strong field, low temperature

Script: §3.3 Non-interacting systems · Sheet 10, Exercise B
{: .spc-script}

#### Question

Sheet 10: what happens for a strong field or a low temperature?

#### Answer

The magnetization saturates, $\langle M \rangle \to N \mu$: all moments point along the field. With $\coth x \to 1$,

$$
\langle M \rangle \approx N \mu \left( 1 - \frac{k_B T}{\mu h} \right)
$$

#### Question

The 1D polymer saturates exponentially, this magnet only like $1 / x$. Why?

#### Hint

What is the smallest energy that disturbs an aligned moment?

#### Answer

There is no gap: a classical moment can tilt by an arbitrarily small angle for an arbitrarily small energy. A polymer segment (or a spin $\frac{1}{2}$) has to flip completely, which costs a finite energy, so flips freeze out exponentially.

#### Question

Check the mean energy with the equipartition theorem.

#### Answer

$\langle E \rangle = -h \langle M \rangle \approx -N \mu h + N k_B T$. For small angles, $-\mu h \cos \theta \approx -\mu h + \frac{1}{2} \mu h \, \theta^2$, and $\vec{\theta}$ has two components: two quadratic terms, each with $\frac{1}{2} k_B T$.

#### Links

- [Fully stretched](#spc:card/polymer/stretched) · [Equipartition theorem](#spc:card/equilibrium/equipartition)

</div>

<!-- Cards: Debye model -->

<div class="spc-card" data-card="debye/heat-curve" markdown="1">

$C(T)$
{: .spc-pill-label}

### Heat capacity $C(T)$

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

What does Debye change in Einstein's picture of a solid?

#### Answer

The atoms don't oscillate independently with one frequency, but collectively: $3N$ normal modes (sound waves, phonons) with frequencies from $0$ up to a cutoff $\omega_D$, and a linear dispersion $\omega = c_s k$. Each mode is a quantum harmonic oscillator.

#### Question

Write the energy as an integral over frequencies.

#### Hint

Each mode carries $\hbar \omega \left( \bar{n} + \frac{1}{2} \right)$. The density of states $D(\omega)$ counts the modes.

#### Answer

$$
E = E_0 + 3N \int_0^{\omega_D} \mathrm{d} \omega \, \frac{3 \omega^2}{\omega_D^3} \, \frac{\hbar \omega}{e^{\beta \hbar \omega} - 1}
$$

#### Question

Derive $C(T)$, using the Debye temperature $\theta_D = \hbar \omega_D / k_B$.

#### Hint

Differentiate under the integral and substitute $u = \beta \hbar \omega$.

#### Answer

$$
C = 9 N k_B \left( \frac{T}{\theta_D} \right)^3 \int_0^{\theta_D / T} \frac{u^4 e^u}{(e^u - 1)^2} \, \mathrm{d} u
$$

There is no closed form; the plot integrates numerically. The integrand is $u^2$ times the heat capacity of one oscillator: Einstein's function, weighted with the density of states.

#### Question

How large is $\theta_D$ for real solids, and what follows?

#### Answer

Hundreds of kelvins (the script estimates $\sim 700 \, \mathrm{K}$ from $c_s \approx 5000 \, \mathrm{m/s}$ and $a \approx 2 \, \text{Å}$). So even at room temperature, the heat capacity of many solids is not yet classical.

#### Links

- [Einstein solid](#spc:group/einstein) · [Black-body radiation](#spc:group/black-body): the same integral without cutoff.

</div>

<div class="spc-card" data-card="debye/heat-low" markdown="1">

$T \ll \theta_D$
{: .spc-pill-label}

### Debye's $T^3$ law

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

How does $C$ behave for $T \ll \theta_D$?

#### Answer

$$
C = \frac{12 \pi^4}{5} N k_B \left( \frac{T}{\theta_D} \right)^3
$$

#### Question

Derive it.

#### Hint

For $T \to 0$, the upper limit $\theta_D / T$ of the energy integral goes to $\infty$.

#### Hint

$\int_0^\infty \frac{u^3}{e^u - 1} \, \mathrm{d} u = \frac{\pi^4}{15}$, as for black-body radiation.

#### Answer

$$
E - E_0 = 9 N k_B T \left( \frac{T}{\theta_D} \right)^3 \int_0^\infty \frac{u^3}{e^u - 1} \, \mathrm{d} u = \frac{3 \pi^4}{5} N k_B \frac{T^4}{\theta_D^3}
$$

and $C = \mathrm{d} E / \mathrm{d} T$. Good to a few percent up to $T \approx \theta_D / 10$. On the log-log axes of the plot, it is the dashed straight line of slope 3.

#### Question

Explain the $T^3$ without any calculation.

#### Answer

Only modes with $\hbar \omega \lesssim k_B T$ are excited, each with about $k_B T$. With $\omega = c_s k$, they fill a sphere of radius $k_T = k_B T / \hbar c_s$ in $k$ space, so their number grows like $T^3$. Hence $E \propto T^4$ and $C \propto T^3$. There is no gap: sound waves of arbitrarily low frequency always exist.

#### Links

- Why Einstein fails here: [Freezing out](#spc:card/einstein/heat-low).
- The same counting gives Stefan–Boltzmann's $T^4$: [Stefan–Boltzmann law](#spc:card/black-body/stefan-boltzmann).
- Metals add a term $\propto T$ from the electrons: [Ideal Fermi fluid](#spc:card/fermi/heat-low).

</div>

<div class="spc-card" data-card="debye/heat-high" markdown="1">

$T \gg \theta_D$
{: .spc-pill-label}

### Classical limit and its corrections

Script: §3.6 Specific heat of a solid · Sheet 7, Exercise 1.1
{: .spc-script}

#### Question

What is $C$ for $T \gg \theta_D$?

#### Answer

Dulong–Petit, $C = 3 N k_B$: for $u \ll 1$, $\frac{u^2 e^u}{(e^u - 1)^2} \approx 1$, and the integral is $u_m^3 / 3$.

#### Question

Sheet 7: find the first corrections by expanding the integrand of the energy in $\theta_D / T$.

#### Hint

$\frac{u^3}{e^u - 1} = u^2 \left( 1 - \frac{u}{2} + \frac{u^2}{12} - \dots \right)$

#### Hint

The zero-point energy is $E_0 = 3N \int_0^{\omega_D} D(\omega) \frac{\hbar \omega}{2} \, \mathrm{d} \omega = \frac{9}{8} N k_B \theta_D$.

#### Answer

With $u_m = \theta_D / T$:

$$
E - E_0 = 9 N k_B T \left[ \frac{1}{3} - \frac{u_m}{8} + \frac{u_m^2}{60} - \dots \right]
= 3 N k_B T - \frac{9}{8} N k_B \theta_D + \frac{3}{20} N k_B \frac{\theta_D^2}{T}
$$

The constant cancels $E_0$ exactly, just like the $-\frac{1}{2}$ cancels the zero-point energy for Einstein. So

$$
E = 3 N k_B T \left[ 1 + \frac{1}{20} \left( \frac{\theta_D}{T} \right)^2 \right], \qquad
C = 3 N k_B \left[ 1 - \frac{1}{20} \left( \frac{\theta_D}{T} \right)^2 \right]
$$

$C$ approaches Dulong–Petit from below, like $1 / T^2$.

#### Links

- Einstein: $C = 3 N k_B \left[ 1 - \frac{1}{12} (\theta_E / T)^2 \right]$, see [Dulong–Petit law](#spc:card/einstein/heat-high).

</div>

<div class="spc-card" data-card="debye/compare" markdown="1">

Einstein
{: .spc-pill-label}

### Einstein versus Debye

Script: §3.6 Specific heat of a solid
{: .spc-script}

#### Question

The plot uses $\theta_E = \sqrt{3/5} \, \theta_D \approx 0.77 \, \theta_D$ for the Einstein curve. Why this value?

#### Hint

Compare the high-temperature expansions of both models.

#### Answer

Einstein gives $C \approx 3 N k_B \left[ 1 - \theta_E^2 / 12 T^2 \right]$, Debye $3 N k_B \left[ 1 - \theta_D^2 / 20 T^2 \right]$. They agree for $\theta_E^2 = \frac{3}{5} \theta_D^2$, so the two curves differ only where the physics differs.

#### Question

Where do they differ, and who is right?

#### Answer

At low temperatures: Einstein falls off like $e^{-\theta_E / T}$, Debye like $T^3$, which the logarithmic axes make plain. At $T = \theta_D / 20$, Einstein is already about 200 times smaller. Experiments on insulators show $T^3$. Einstein has no low-frequency modes, so it freezes out too early.

#### Question

So is the Einstein model useless?

#### Answer

No: it describes optical phonons (a narrow band at finite frequency) and molecular vibrations well. And both models share the core idea: quantized oscillators plus a density of states.

#### Links

- [Optical phonons](#spc:card/debye/optical) · [Einstein solid](#spc:group/einstein)

</div>

<div class="spc-card" data-card="debye/dos" markdown="1">

$D(\omega)$
{: .spc-pill-label}

### Counting modes

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

Why does the density of states grow like $\omega^2$?

#### Hint

With periodic boundary conditions in a cube of side $L$, which wave vectors are allowed?

#### Answer

$k_i = 2 \pi n_i / L$: one $\vec{k}$ per volume $(2 \pi)^3 / V$ of $k$ space. With 3 polarizations, the number of modes with $\lvert \vec{k} \rvert < k$ is $3 \frac{V}{(2 \pi)^3} \frac{4 \pi}{3} k^3$. With $\omega = c_s k$ that grows like $\omega^3$, so $D \propto \omega^2$.

#### Question

How do you fix $\omega_D$?

#### Answer

There must be exactly $3N$ modes:

$$
\frac{V \omega_D^3}{2 \pi^2 c_s^3} = 3 N
\quad \Rightarrow \quad
\omega_D = c_s \left( \frac{6 \pi^2 N}{V} \right)^{1/3} \approx 3.9 \, \frac{c_s}{a}
$$

and normalized, $D(\omega) = 3 \omega^2 / \omega_D^3$ for $\omega \le \omega_D$.

#### Question

Where else do you meet this density of states?

#### Answer

For photons: also $\propto \omega^2$ (linear dispersion), but with 2 polarizations and no cutoff. Massive particles with $\epsilon = p^2 / 2m$ have $D \propto \sqrt{\epsilon}$ instead.

#### Links

- [Planck's law](#spc:card/black-body/planck) · [Fermi sea](#spc:card/fermi/sea)

</div>

<div class="spc-card" data-card="debye/dos-einstein" markdown="1">

Einstein
{: .spc-pill-label}

### Einstein's density of states

Script: §2.8 Einstein model · §3.6 Specific heat of a solid
{: .spc-script}

#### Question

What is the density of states of the Einstein model?

#### Answer

$D(\omega) = \delta(\omega - \omega_E)$: all $3N$ oscillators have the same frequency.

#### Question

Write $C$ for an arbitrary $D(\omega)$.

#### Answer

$$
C = 3 N k_B \int \mathrm{d} \omega \, D(\omega) \, \frac{(\beta \hbar \omega)^2 e^{\beta \hbar \omega}}{(e^{\beta \hbar \omega} - 1)^2}
$$

Every model of a solid is a choice of $D(\omega)$.

#### Question

Why do Einstein and Debye agree at high temperatures, but not at low ones?

#### Answer

At high $T$, every mode carries $k_B T$ whatever its frequency, so only the total number of modes, $3N$, matters. At low $T$, only the low-frequency end of $D$ counts: Debye has modes there ($\propto \omega^2$), Einstein has none.

</div>

<div class="spc-card" data-card="debye/cutoff" markdown="1">

$\omega > \omega_D$
{: .spc-pill-label}

### Why a cutoff?

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

Why are there no modes above $\omega_D$?

#### Answer

$N$ atoms have $3N$ degrees of freedom, so there are only $3N$ normal modes. Waves shorter than about $2a$ are nothing new: a wave seen only at the lattice sites looks the same for $k$ and $k + 2 \pi / a$. Debye replaces the Brillouin zone by a sphere of the same volume, with $k_D = \omega_D / c_s \approx 3.9 / a$ (compare $\pi / a \approx 3.1 / a$).

#### Question

What would happen without a cutoff?

#### Answer

Infinitely many modes, each with $k_B T$ at high temperature: the energy would diverge, an ultraviolet catastrophe as for classical radiation. For photons there is no lattice and no cutoff. There, quantization alone saves the day by freezing out the modes with $\hbar \omega \gg k_B T$.

#### Links

- [Rayleigh–Jeans](#spc:card/black-body/rayleigh-jeans)

</div>

<div class="spc-card" data-card="debye/sound" markdown="1">

$k a \ll 1$
{: .spc-pill-label}

### Sound waves

Script: §3.6 Specific heat of a solid (Debye model, linear chain)
{: .spc-script}

#### Question

How does $\omega(k)$ behave for long waves?

#### Answer

Linearly, $\omega \approx c_s k$ with the speed of sound $c_s = a \sqrt{\kappa / m}$. It is the continuum limit, the wave equation $\ddot{q} = c_s^2 q''$.

#### Question

The linear dispersion is wrong for large $k$. Why does Debye get the low-temperature law exactly right anyway?

#### Answer

At $k_B T \ll \hbar \omega_D$, only the lowest frequencies are excited, and those are long waves, where $\omega = c_s k$ is exact. Errors at large $k$ only matter at higher temperatures. (In 3D, longitudinal and transverse waves have different $c_s$, which an average absorbs.)

</div>

<div class="spc-card" data-card="debye/dispersion" markdown="1">

$\omega(k)$
{: .spc-pill-label}

### Linear chain

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

Masses $m$ at spacing $a$, connected by springs $\kappa$. Equation of motion for the displacement $q_n$ of atom $n$?

#### Answer

$$
m \ddot{q}_n = \kappa (q_{n+1} - q_n) - \kappa (q_n - q_{n-1}) = \kappa (q_{n+1} + q_{n-1} - 2 q_n)
$$

a discretized second derivative.

#### Question

Derive the dispersion relation $\omega(k)$.

#### Hint

Try $q_n = A e^{i (\omega t + k n a)}$.

#### Answer

$-m \omega^2 = \kappa (e^{i k a} + e^{-i k a} - 2) = -4 \kappa \sin^2 \frac{k a}{2}$, so

$$
\omega(k) = 2 \sqrt{\frac{\kappa}{m}} \left\lvert \sin \frac{k a}{2} \right\rvert
$$

#### Question

How many different $k$ are there?

#### Answer

Periodic boundary conditions $q_n = q_{n+N}$ allow $k_j = 2 \pi j / N a$, and $k$ only matters modulo $2 \pi / a$. So $N$ values in the Brillouin zone $-\pi / a < k \le \pi / a$: as many modes as atoms.

</div>

<div class="spc-card" data-card="debye/zone-edge" markdown="1">

$k \to \pi / a$
{: .spc-pill-label}

### Zone boundary

Script: §3.6 Specific heat of a solid (Debye model)
{: .spc-script}

#### Question

What do the atoms do at $k = \pi / a$?

#### Answer

Neighbors oscillate against each other ($e^{i \pi} = -1$), with the highest frequency $2 \sqrt{\kappa / m}$. The group velocity $\mathrm{d} \omega / \mathrm{d} k$ vanishes: a standing wave.

#### Question

The Debye line overshoots the true $\omega$ here. When does that matter?

#### Answer

Only at $T \gtrsim \theta_D$, where these modes are excited. But there every mode carries $k_B T$ regardless of its frequency, so the error is small again. Debye is exact at both ends and approximate only in between.

</div>

<div class="spc-card" data-card="debye/phonons" markdown="1">

### Counting phonons

Script: §3.6 Specific heat of a solid · Sheet 7, Exercise 1.2
{: .spc-script}

#### Question

Sheet 7: write the mean number of phonons as an integral.

#### Hint

Like the energy, but count each mode's $\bar{n}$ without the factor $\hbar \omega$.

#### Answer

$$
\langle N_\text{ph} \rangle = 3N \int_0^{\omega_D} D(\omega) \, \bar{n}(\omega) \, \mathrm{d} \omega
= 9 N \left( \frac{T}{\theta_D} \right)^3 \int_0^{\theta_D / T} \frac{u^2}{e^u - 1} \, \mathrm{d} u
$$

#### Question

Evaluate it at low and high temperatures.

#### Answer

Low $T$: $\int_0^\infty \frac{u^2}{e^u - 1} \, \mathrm{d} u = 2 \zeta(3)$, so $\langle N_\text{ph} \rangle \approx 18 \zeta(3) N (T / \theta_D)^3 \approx 21.6 \, N (T / \theta_D)^3$.

High $T$: $\frac{u^2}{e^u - 1} \approx u$, so $\langle N_\text{ph} \rangle \approx \frac{9}{2} N \frac{T}{\theta_D}$: it grows without bound, each mode holding $k_B T / \hbar \omega$ phonons.

#### Question

Why isn't the phonon number fixed, and what is their chemical potential?

#### Answer

Phonons are quanta of excitation, created and destroyed freely. Minimizing $F$ over a non-conserved number gives $\mu = 0$, as for photons. That is why $\bar{n} = 1 / (e^{\beta \hbar \omega} - 1)$ is a Bose distribution with $\mu = 0$.

#### Links

- [Counting photons](#spc:card/black-body/photons)

</div>

<div class="spc-card" data-card="debye/optical" markdown="1">

### Optical phonons

Script: §3.6 Specific heat of a solid (final comments) · Sheet 7, Exercise A
{: .spc-script}

#### Question

Sheet 7: NaCl has two atoms per unit cell. Model: $D(\omega) = D_D(\omega) + \delta(\omega - 2 \omega_D)$, with the Debye part $D_D$ for $N$ cells. What is $C$ at high $T$?

#### Answer

Each part holds $3N$ modes, each $k_B$: $C \to 6 N k_B$, Dulong–Petit for $2N$ atoms.

#### Question

And at low $T$? Which part dominates, and why?

#### Answer

The acoustic part gives $\frac{12 \pi^4}{5} N k_B (T / \theta_D)^3$. The optical part is an Einstein solid with $\theta = 2 \theta_D$, which gives $3 N k_B (2 \theta_D / T)^2 e^{-2 \theta_D / T}$: exponentially small, since it has a gap. Acoustic branches go to $\omega = 0$ at $k = 0$, optical ones don't.

#### Question

Why are they called acoustic and optical?

#### Answer

In acoustic modes, neighbors move in phase for $k \to 0$: they define the speed of sound. In optical modes, the atoms of a cell move against each other. With opposite charges (Na⁺, Cl⁻), this makes an oscillating dipole that couples to light in the infrared.

#### Links

- [Einstein versus Debye](#spc:card/debye/compare)

</div>

<!-- Cards: Molecular gases -->

<div class="spc-card" data-card="molecular-gases/translation" markdown="1">

$T \ll \theta_r$
{: .spc-pill-label}

### Translation only

Script: §3.4 Equipartition theorem · §3.5 Molecular gases
{: .spc-script}

#### Question

Which value does $C$ take at the lowest temperatures, and why?

#### Answer

$C = \frac{3}{2} N k_B$: three quadratic terms of the kinetic energy. Rotations (gap $2 k_B \theta_r$) and vibrations are frozen out.

#### Question

Why may you add the contributions of the different motions?

#### Answer

If the motions are independent, the energy is a sum and the partition sum a product: $Z = Z_\text{trans} Z_\text{rot} Z_\text{vib} Z_\text{elec} Z_\text{nuc}$. Then $\ln Z$, $E$ and $C$ are sums.

#### Question

Why does a single atom have no rotational contribution at all, and why doesn't a diatomic molecule rotate about its axis?

#### Answer

The moments of inertia are tiny (only the electrons are off the axis), so the rotational temperatures are huge, and quantum mechanically the wave function is symmetric about that axis anyway.

#### Question

Can you see this plateau for H₂?

#### Answer

Barely: H₂ liquefies around $20 \, \mathrm{K}$, while $\theta_r \approx 85 \, \mathrm{K}$. The plot is schematic: a heteronuclear rotator with $\theta_v = 70 \, \theta_r$ as for H₂.

</div>

<div class="spc-card" data-card="molecular-gases/rotation" markdown="1">

$\theta_r \ll T \ll \theta_v$
{: .spc-pill-label}

### Rotations join

Script: §3.4 Equipartition theorem · §3.5 Molecular gases (rotational modes)
{: .spc-script}

#### Question

Which plateau is this, and why?

#### Answer

$C = \frac{5}{2} N k_B$: 3 translations plus 2 rotations. This is what you measure for N₂ and O₂ at room temperature.

#### Question

Write the classical Hamiltonian of the rotation and its partition function.

#### Answer

$\mathcal{H}_\text{rot} = \frac{1}{2I} \left( p_\Theta^2 + \frac{p_\Phi^2}{\sin^2 \Theta} \right)$: two quadratic momenta, so $k_B T$ in total.

$$
z_\text{rot} = \frac{1}{h^2} \int \mathrm{d} \Theta \, \mathrm{d} \Phi \, \mathrm{d} p_\Theta \, \mathrm{d} p_\Phi \, e^{-\beta \mathcal{H}_\text{rot}} = \frac{2 I k_B T}{\hbar^2} = \frac{T}{\theta_r}
$$

with the rotational temperature $\theta_r = \hbar^2 / 2 I k_B$.

#### Question

How large are $\theta_r$ and $\theta_v$ for H₂?

#### Answer

$\theta_r \approx 85 \, \mathrm{K}$ and $\theta_v \approx 6100 \, \mathrm{K}$. Room temperature lies in between.

#### Links

- How the rotations join: [Rigid rotator](#spc:card/molecular-gases/rotor-curve).

</div>

<div class="spc-card" data-card="molecular-gases/vibration" markdown="1">

$T \gg \theta_v$
{: .spc-pill-label}

### Vibrations join

Script: §3.4 Equipartition theorem · §3.5 Molecular gases (vibrational modes)
{: .spc-script}

#### Question

Which plateau is this, and why?

#### Answer

$C = \frac{7}{2} N k_B$: the vibration adds kinetic and potential energy, two quadratic terms. Each vibration is an Einstein oscillator with $\theta_v = \hbar \omega / k_B$.

#### Question

What does equipartition predict for triatomic molecules, linear and bent?

#### Answer

Both have 9 coordinates. Bent: 3 translations, 3 rotations, 3 vibrations, so $f = 3 + 3 + 2 \cdot 3 = 12$ and $C = 6 N k_B$. Linear: 3 + 2 + 2 · 4 = 13 and $C = \frac{13}{2} N k_B$. Measuring $C$ reveals the shape.

#### Question

Do you really reach this plateau for H₂?

#### Answer

Hardly: around $10^4 \, \mathrm{K}$ the molecules start to dissociate. And anharmonicity tilts the plateau upwards.

#### Links

- [Anharmonic vibrations](#spc:card/molecular-gases/anharmonic) · [Einstein solid](#spc:group/einstein)

</div>

<div class="spc-card" data-card="molecular-gases/rotor-curve" markdown="1">

$C_\text{rot}(T)$
{: .spc-pill-label}

### Rigid rotator

Script: §3.5 Molecular gases (rotational modes) · Sheet 6, Exercise 1
{: .spc-script}

#### Question

Sheet 6: energy levels and partition sum of a rigid rotator, such as CO?

#### Answer

$\epsilon_l = \frac{\hbar^2}{2I} l (l + 1)$ with degeneracy $2l + 1$:

$$
z = \sum_{l = 0}^\infty (2l + 1) \, e^{-l (l + 1) \theta_r / T}, \qquad \theta_r = \frac{\hbar^2}{2 I k_B}
$$

#### Question

$C_\text{rot}$ overshoots $k_B$ (maximum $\approx 1.10 \, k_B$ at $T \approx 0.8 \, \theta_r$). Why must it?

#### Hint

At high $T$, $z \approx T / \theta_r + \frac{1}{3}$. What does that mean for $E - k_B T$, and so for $\int_0^\infty (C - k_B) \, \mathrm{d} T$?

#### Answer

$E = k_B T^2 \partial_T \ln z \to k_B T - \frac{1}{3} k_B \theta_r$, so the quantum rotator lags behind the classical one by only $k_B \theta_r / 3$ in total: $\int_0^\infty (C - k_B) \, \mathrm{d} T = -\frac{1}{3} k_B \theta_r$. But up to where $C$ first reaches $k_B$, it has already fallen behind by about $0.41 \, k_B \theta_r$ (the gap to $l = 1$ is large). It has to catch up by overshooting.

#### Links

- Two identical nuclei change everything: [Parahydrogen](#spc:card/molecular-gases/para).

</div>

<div class="spc-card" data-card="molecular-gases/rotor-low" markdown="1">

$T \ll \theta_r$
{: .spc-pill-label}

### The lowest two levels

Script: §3.5 Molecular gases · Sheet 6, Exercise 1.3
{: .spc-script}

#### Question

Sheet 6: why do only the two lowest levels matter at low temperatures? Approximate $z$.

#### Answer

The next level, $l = 2$, comes with $e^{-6 \theta_r / T}$, much smaller than $e^{-2 \theta_r / T}$. So $z \approx 1 + 3 e^{-\Delta / k_B T}$ with $\Delta = \hbar^2 / I = 2 k_B \theta_r$; the 3 is the degeneracy of $l = 1$.

#### Question

$E$ and $C$?

#### Answer

$$
E = \frac{3 \Delta e^{-\beta \Delta}}{1 + 3 e^{-\beta \Delta}} \approx 3 \Delta e^{-\Delta / k_B T}, \qquad
C \approx 3 k_B \left( \frac{\Delta}{k_B T} \right)^2 e^{-\Delta / k_B T}
$$

the dashed curve, which fails around the maximum, where $l \ge 2$ joins in.

#### Question

Two quick checks that catch most mistakes here?

#### Answer

Units: $E$ must be an energy, not a temperature like $\hbar^2 / I k_B$. Limit: $E \to 0$ for $T \to 0$, since the molecule sits in its ground state. (And $\ln (1 + 3 e^{-\beta \Delta}) \ne \ln 3 - \beta \Delta$.)

</div>

<div class="spc-card" data-card="molecular-gases/rotor-high" markdown="1">

$T \gg \theta_r$
{: .spc-pill-label}

### Classical rotator

Script: §3.5 Molecular gases · Sheet 6, Exercise 1.1–1.2
{: .spc-script}

#### Question

Sheet 6: why may you replace the sum over $l$ by an integral at high temperatures?

#### Answer

The summand $f(l) = (2l + 1) e^{-l (l + 1) \theta_r / T}$ hardly changes from $l$ to $l + 1$ when $\theta_r / T \ll 1$. Then each term is $f(l) \approx \int_{l - 1/2}^{l + 1/2} f(l') \, \mathrm{d} l'$, and these unit intervals glue together into one integral.

#### Question

Calculate it, and get $E$ and $C$.

#### Hint

$2l + 1$ is the derivative of $l (l + 1)$.

#### Answer

With $x = l (l + 1)$, $\mathrm{d} x = (2l + 1) \, \mathrm{d} l$:

$$
z \approx \int_0^\infty e^{-x \theta_r / T} \, \mathrm{d} x = \frac{T}{\theta_r}
$$

so $E = k_B T^2 \partial_T \ln z = k_B T$ and $C = k_B$: two rotational degrees of freedom. It equals the classical partition function. (Euler–Maclaurin adds $\frac{1}{3} + \frac{\theta_r}{15 T}$.)

</div>

<div class="spc-card" data-card="molecular-gases/para" markdown="1">

para
{: .spc-pill-label}

### Parahydrogen

Script: §3.5 Molecular gases (ortho- and parahydrogen)
{: .spc-script}

#### Question

Why does parahydrogen have only even $l$, and orthohydrogen only odd $l$?

#### Hint

The two protons are fermions: the total wave function must change sign under their exchange. What does the exchange do to $Y_{lm}$, and to the nuclear spin state?

#### Answer

Exchange gives $(-1)^l$ from $Y_{lm}$. The spin singlet ($S = 0$, para) is antisymmetric, the triplet ($S = 1$, ortho) symmetric, so the total sign is $(-1)^{l + S + 1} \overset{!}{=} -1$. Para: $l$ even. Ortho: $l$ odd.

#### Question

Why is the hump of para so much later and higher than the heteronuclear one?

#### Answer

Its first excited level is $l = 2$: a gap of $6 k_B \theta_r$ instead of $2 k_B \theta_r$, and 5 states. Only every second level exists, so the levels are sparse and the rise looks like a Schottky hump.

#### Question

Which form does hydrogen take at $T \to 0$ in equilibrium?

#### Answer

Pure para: only $l = 0$ survives.

</div>

<div class="spc-card" data-card="molecular-gases/equilibrium" markdown="1">

equilibrium
{: .spc-pill-label}

### Hydrogen in equilibrium

Script: §3.5 Molecular gases (ortho- and parahydrogen)
{: .spc-script}

#### Question

What is the rotational partition sum of H₂ when ortho and para are in equilibrium?

#### Answer

$$
z_\text{rot} = z_\text{para} + 3 z_\text{ortho}, \qquad
z_\text{para} = \sum_{l \text{ even}} (2l + 1) e^{-l(l + 1) \theta_r / T}, \quad
z_\text{ortho} = \sum_{l \text{ odd}} (\dots)
$$

The 3 counts the nuclear spin triplet.

#### Question

What is the ratio ortho : para at high temperatures?

#### Answer

$3 : 1$: at high $T$, $z_\text{ortho} \approx z_\text{para}$ (half of the levels each), weighted with the 3 and 1 nuclear spin states.

#### Question

Why such a high peak?

#### Answer

On heating, para molecules turn into ortho ones until the ratio reaches $3 : 1$, and each conversion needs the $l = 0 \to 1$ energy $2 k_B \theta_r$. That extra heat sink adds to $C$.

</div>

<div class="spc-card" data-card="molecular-gases/normal" markdown="1">

3 : 1
{: .spc-pill-label}

### Normal hydrogen

Script: §3.5 Molecular gases (ortho- and parahydrogen)
{: .spc-script}

#### Question

Measurements follow this dashed curve, not the equilibrium one. Why?

#### Answer

Converting ortho into para needs a nuclear spin flip, a very weak interaction: relaxation takes about a year. During an experiment, the $3 : 1$ mixture from room temperature stays frozen in, like two separate gases.

#### Question

How do you compute its $C$?

#### Answer

As a weighted average of two gases, $C = \frac{3}{4} C_\text{ortho} + \frac{1}{4} C_\text{para}$, not from the joint $z_\text{rot}$. The measured heat capacity depends on the preparation of the sample.

</div>

<div class="spc-card" data-card="equilibrium/equipartition" markdown="1">

### Equipartition theorem

Script: §3.4 Equipartition theorem (with the virial theorem)
{: .spc-script}

#### Question

State the equipartition theorem.

#### Answer

In the classical limit, every quadratic term in the Hamiltonian contributes $\frac{1}{2} k_B T$ to $E$ and $\frac{1}{2} k_B$ to $C$.

#### Question

Prove it for $\mathcal{H} = A q^2 + B p^2$.

#### Answer

$z \propto \int \mathrm{d} q \, \mathrm{d} p \, e^{-\beta (A q^2 + B p^2)} = \frac{\pi}{\beta \sqrt{A B}} \propto T^{f/2}$ with $f = 2$, so $E = -\partial_\beta \ln z = \frac{f}{2} k_B T$. Each quadratic term contributes a factor $T^{1/2}$ to $z$.

#### Question

The virial theorem: what is $\left\langle x_i \pdv{\mathcal{H}}{x_j} \right\rangle$ for a phase-space coordinate $x_i$?

#### Hint

Write $\pdv{\mathcal{H}}{x_j} e^{-\beta \mathcal{H}} = -\frac{1}{\beta} \pdv{}{x_j} e^{-\beta \mathcal{H}}$ and integrate by parts.

#### Answer

$\delta_{ij} k_B T$. For a potential $V \propto \lvert q \rvert^n$ this gives $\langle V \rangle = k_B T / n$: only quadratic terms ($n = 2$) give $\frac{1}{2} k_B T$.

#### Question

Why doesn't the two-state system obey equipartition?

#### Answer

It has no quadratic terms, and its spectrum is discrete and bounded. Quantum systems obey equipartition only where $k_B T$ is much larger than the level spacing.

#### Links

- Linear in $\lvert p \rvert$ instead: [Ultrarelativistic gas](#spc:card/black-body/pressure).

</div>

<div class="spc-card" data-card="molecular-gases/anharmonic" markdown="1">

### Anharmonic vibrations

Script: §3.5 Molecular gases (vibrational modes) · Sheet 8, Exercise 1
{: .spc-script}

#### Question

Sheet 8: a vibrating molecule has the levels $\epsilon_n = \hbar \omega \left[ \left( n + \frac{1}{2} \right) - \alpha \left( n + \frac{1}{2} \right)^2 \right]$ with $\alpha \ll 1$. Find $z_\text{vib}$ to first order in $\alpha$.

#### Hint

Expand $e^{\beta \hbar \omega \alpha (n + 1/2)^2} \approx 1 + \beta \hbar \omega \alpha \left( n + \frac{1}{2} \right)^2$. Sums like $\sum_n n q^n$ come from $q \dv{}{q} \frac{1}{1 - q}$.

#### Answer

With $q = e^{-\beta \hbar \omega}$:

$$
z_\text{vib} = \frac{e^{-\beta \hbar \omega / 2}}{1 - q} \left[ 1 + \alpha \frac{\beta \hbar \omega}{4} \, \frac{1 + 6q + q^2}{(1 - q)^2} \right]
$$

#### Question

Sheet 8: what is the mean energy $E_\text{vib}$ of $N$ molecules?

#### Hint

Take the logarithm first: $\ln (1 + \alpha \dots) \approx \alpha \dots$. Then $E = -N \partial_\beta \ln z_\text{vib}$.

#### Answer

$$
\begin{aligned}
E_\text{vib} = N \hbar \omega \bigg[ & \frac{1}{2} + \frac{q}{1 - q} \\
& - \frac{\alpha}{4} \, \frac{1 + 6q + q^2}{(1 - q)^2} \\
& + 2 \alpha \beta \hbar \omega \, \frac{q (1 + q)}{(1 - q)^3} \bigg]
\end{aligned}
$$

First the harmonic oscillator, then two corrections: all levels are lowered, and the higher ones get more populated because of that. For $q \to 0$, only the ground state is left, $\epsilon_0 = \hbar \omega \left( \frac{1}{2} - \frac{\alpha}{4} \right)$.

#### Question

What is $C$ at high temperatures, and why?

#### Answer

$$
C \approx N k_B \left( 1 + 4 \alpha \frac{k_B T}{\hbar \omega} \right)
$$

It grows linearly: the levels get denser for larger $n$, so the molecule stores more energy per kelvin. Classically, the potential is softer than quadratic, so equipartition doesn't apply.

#### Question

And at low temperatures?

#### Answer

Only the two lowest levels matter, with the gap $\Delta = \epsilon_1 - \epsilon_0 = \hbar \omega (1 - 2 \alpha)$: $C \approx N k_B (\Delta / k_B T)^2 e^{-\Delta / k_B T}$. The smaller gap delays the freezing out a bit.

#### Links

- The expansion $\frac{1}{e^x - 1} = \frac{1}{x} - \frac{1}{2} + \frac{x}{12} - \dots$: [Classical limit](#spc:card/einstein/energy-high).

</div>

<!-- Cards: Black-body radiation -->

<div class="spc-card" data-card="black-body/planck" markdown="1">

$u(\omega)$
{: .spc-pill-label}

### Planck's law

Script: §3.7 Black body radiation (Planck spectrum) · §5.3 The photon gas
{: .spc-script}

#### Question

What is the spectral energy density $u(\omega)$ of black-body radiation?

#### Answer

$$
u(\omega) = \frac{\hbar}{\pi^2 c^3} \, \frac{\omega^3}{e^{\hbar \omega / k_B T} - 1},
\qquad \frac{E}{V} = \int_0^\infty u(\omega) \, \mathrm{d} \omega
$$

#### Question

Derive it.

#### Hint

As in the Debye model: count modes in a box, and treat each as a quantum oscillator. What is different for light?

#### Answer

Modes: $2 \times \frac{V}{(2 \pi)^3} 4 \pi k^2 \, \mathrm{d} k = \frac{V \omega^2}{\pi^2 c^3} \mathrm{d} \omega$ for 2 polarizations and $\omega = c k$. Each carries $\hbar \omega \bar{n}$ with $\bar{n} = 1 / (e^{\beta \hbar \omega} - 1)$ (the zero-point energy is dropped). Unlike phonons: no longitudinal mode, no cutoff, and $\omega = c k$ is exact.

#### Question

Say it in the language of quantum fluids.

#### Answer

Photons are bosons with $\mu = 0$ (their number isn't conserved), with $D(\epsilon) \propto \epsilon^2$. $\bar{n}$ is the Bose distribution at $\mu = 0$.

#### Links

- [Counting modes](#spc:card/debye/dos) · [Occupation numbers](#spc:card/fermi/occupation-numbers)

</div>

<div class="spc-card" data-card="black-body/rayleigh-jeans" markdown="1">

$\hbar \omega \ll k_B T$
{: .spc-pill-label}

### Rayleigh–Jeans and the ultraviolet catastrophe

Script: §3.7 Black body radiation (Planck spectrum)
{: .spc-script}

#### Question

What does Planck's law give for low frequencies?

#### Answer

$\bar{n} \approx k_B T / \hbar \omega$, so $u \approx \frac{\omega^2}{\pi^2 c^3} k_B T$: the classical Rayleigh–Jeans law, $k_B T$ per mode.

#### Question

What goes wrong if you trust it for all frequencies?

#### Answer

Every mode gets $k_B T$, but there are infinitely many modes ($\propto \omega^2$): $\int u \, \mathrm{d} \omega$ diverges, the ultraviolet catastrophe. Quantization freezes out the modes with $\hbar \omega \gg k_B T$.

#### Links

- A solid escapes this by its finite number of modes: [Why a cutoff?](#spc:card/debye/cutoff)

</div>

<div class="spc-card" data-card="black-body/wien" markdown="1">

$\hbar \omega \gg k_B T$
{: .spc-pill-label}

### Wien's tail

Script: §3.7 Black body radiation (Planck spectrum)
{: .spc-script}

#### Question

What does Planck's law give for high frequencies?

#### Answer

$u \approx \frac{\hbar}{\pi^2 c^3} \omega^3 e^{-\hbar \omega / k_B T}$: Wien's law, with a plain Boltzmann factor.

#### Question

Both limits were known to Planck. What do they mean for the photons?

#### Answer

$\frac{1}{e^x - 1}$ is $\approx \frac{1}{x}$ for $x \ll 1$: many photons per mode, a classical wave. It is $\approx e^{-x}$ for $x \gg 1$: rare photons that behave like classical particles. Planck's formula connects the two.

#### Links

- The same tail for fermions: [Boltzmann tail](#spc:card/fermi/tail).

</div>

<div class="spc-card" data-card="black-body/peak" markdown="1">

maximum
{: .spc-pill-label}

### Wien's displacement law

Script: §3.7 Black body radiation (Planck spectrum)
{: .spc-script}

#### Question

Where is the maximum of $u(\omega)$?

#### Hint

Set $\dv{}{x} \frac{x^3}{e^x - 1} = 0$.

#### Answer

$3 (e^x - 1) = x e^x$, i.e. $x = 3 (1 - e^{-x})$, so $x \approx 2.82$:

$$
\hbar \omega_\text{max} = 2.82 \, k_B T
$$

The peak moves linearly with $T$.

#### Question

Examples?

#### Answer

The sun ($5800 \, \mathrm{K}$) peaks in the visible, the earth and our bodies ($300 \, \mathrm{K}$) in the infrared, the cosmic background ($2.7 \, \mathrm{K}$) in microwaves. Per wavelength, the maximum lies elsewhere ($\lambda_\text{max} T \approx 2.9 \, \mathrm{mm \, K}$), since $\mathrm{d} \omega / \mathrm{d} \lambda$ distorts the spectrum.

</div>

<div class="spc-card" data-card="black-body/stefan-boltzmann" markdown="1">

### Stefan–Boltzmann law

Script: §3.7 Black body radiation (Stefan–Boltzmann law, solar energy and the greenhouse effect)
{: .spc-script}

#### Question

What is the total energy density of black-body radiation?

#### Answer

$$
\frac{E}{V} = \frac{(k_B T)^4}{\pi^2 \hbar^3 c^3} \int_0^\infty \frac{x^3}{e^x - 1} \, \mathrm{d} x = \frac{\pi^2 k_B^4}{15 \hbar^3 c^3} T^4 = \frac{4 \sigma}{c} T^4
$$

#### Question

How do you get $\int_0^\infty \frac{x^3}{e^x - 1} \, \mathrm{d} x = \frac{\pi^4}{15}$?

#### Answer

Expand $\frac{1}{e^x - 1} = \sum_{n \ge 1} e^{-n x}$, and use $\int_0^\infty x^3 e^{-n x} \, \mathrm{d} x = 6 / n^4$: the result is $6 \zeta(4) = 6 \cdot \frac{\pi^4}{90}$.

#### Question

A hole in the cavity emits $J = \sigma T^4$ per area. Where does the factor $\frac{c}{4}$ between $J$ and $E / V$ come from?

#### Answer

Photons fly in all directions, and only the outward component through the hole counts: $\frac{1}{4 \pi} \int_0^{2 \pi} \mathrm{d} \Phi \int_0^1 \mathrm{d} (\cos \Theta) \cos \Theta = \frac{1}{4}$.

#### Question

How warm should the earth be without an atmosphere?

#### Answer

The earth absorbs $\sigma T_s^4 (R_s / r)^2$ on its cross section $\pi R_E^2$ and emits $\sigma T_E^4$ from its whole surface $4 \pi R_E^2$:

$$
T_E = T_s \sqrt{\frac{R_s}{2 r}} \approx 280 \, \mathrm{K}
$$

With 30 % reflected (albedo), $256 \, \mathrm{K}$. The greenhouse effect brings it to about $290 \, \mathrm{K}$.

</div>

<div class="spc-card" data-card="black-body/photons" markdown="1">

### Counting photons

Script: §3.7 Black body radiation · §5.3 The photon gas · Sheet 7, Exercise B
{: .spc-script}

#### Question

How many photons are in a cavity of volume $V$?

#### Answer

$$
N = \frac{V}{\pi^2} \left( \frac{k_B T}{\hbar c} \right)^3 \int_0^\infty \frac{x^2}{e^x - 1} \, \mathrm{d} x
= \frac{2 \zeta(3)}{\pi^2} V \left( \frac{k_B T}{\hbar c} \right)^3
\approx 2.03 \cdot 10^7 \, V T^3
$$

in SI units (m³, K), with $\int_0^\infty \frac{x^2}{e^x - 1} \, \mathrm{d} x = \Gamma(3) \zeta(3)$.

#### Question

What is the mean energy per photon?

#### Answer

$\frac{E}{N} = \frac{\pi^4 / 15}{2 \zeta(3)} k_B T \approx 2.70 \, k_B T$.

#### Question

Sheet 7: model the universe as a black-body cavity of radius $10^{26} \, \mathrm{m}$ at $3 \, \mathrm{K}$. Estimate $E$ and $N$.

#### Answer

$V \approx 4.2 \cdot 10^{78} \, \mathrm{m^3}$, so $E = \frac{4 \sigma}{c} V T^4 \approx 2.6 \cdot 10^{65} \, \mathrm{J}$ and $N \approx 2.3 \cdot 10^{87}$ photons.

#### Links

- The same integral for phonons: [Counting phonons](#spc:card/debye/phonons).

</div>

<div class="spc-card" data-card="black-body/pressure" markdown="1">

### Radiation pressure and the ultrarelativistic gas

Script: §3.7 Black body radiation · Sheet 5, Exercise A · Sheet 6, Exercise B
{: .spc-script}

#### Question

How does the energy of a mode depend on $V$, and what pressure follows?

#### Answer

$\epsilon = \hbar c k \propto 1 / L = V^{-1/3}$. At fixed occupations, $p = -\partial E / \partial V = \frac{1}{3} E / V$. For $\epsilon = p^2 / 2m \propto V^{-2/3}$ instead: $p = \frac{2}{3} E / V$.

#### Question

Sheet 6: the classical ultrarelativistic gas, $\mathcal{H} = c \sum_i \lvert \vec{p}_i \rvert$. Compute $z$, $E$ and $p$.

#### Answer

$$
z = \frac{V}{h^3} \int \mathrm{d}^3 p \, e^{-\beta c p} = \frac{8 \pi V}{h^3} \left( \frac{k_B T}{c} \right)^3
$$

and $Z = z^N / N!$ give $E = 3 N k_B T$ and $p V = N k_B T$. So $p V = E / 3$, as for light.

#### Question

Why $3 k_B T$ per particle, and not $\frac{3}{2} k_B T$?

#### Answer

The energy is linear in $\lvert \vec{p} \rvert$, not quadratic. The virial theorem gives $\langle \vec{p} \cdot \nabla_p \mathcal{H} \rangle = \langle c p \rangle = 3 k_B T$.

#### Question

Sheet 5: why is $\Omega(E)$, the number of states in a thin shell, as good as the whole phase-space volume $\Phi(E)$ for large $N$?

#### Answer

$\Phi \propto E^{3N}$: in high dimensions, almost all of the volume sits right below the surface. The shell $[E - \Delta E, E]$ holds the fraction $1 - (1 - \Delta E / E)^{3N} \to 1$, so $\ln \Omega = \ln \Phi$ up to negligible terms.

#### Question

Sheet 5: compute $\Phi(E)$ and get the equations of state from it.

#### Hint

The momentum integral over $\sum_i p_i \le E / c$ is given on the sheet: $\int p_1^2 \cdots p_N^2 \, \mathrm{d} p_1 \cdots \mathrm{d} p_N = \frac{2^N}{(3N)!} \left( \frac{E}{c} \right)^{3N}$.

#### Answer

$$
\Phi(E) = \frac{1}{N!} \left( \frac{8 \pi V}{h^3 c^3} \right)^N \frac{E^{3N}}{(3N)!}
$$

$$
S = N k_B \left[ \ln \left( \frac{8 \pi V}{N h^3 c^3} \left( \frac{E}{3N} \right)^3 \right) + 4 \right]
$$

So $\frac{1}{T} = \pdv{S}{E} = \frac{3 N k_B}{E}$ and $\frac{p}{T} = \pdv{S}{V} = \frac{N k_B}{V}$: $E = 3 N k_B T$ and $p V = N k_B T$, as in the canonical ensemble. Compared to the ideal gas, only the caloric equation of state changes.

</div>

<!-- Cards: Grandcanonical ensemble -->

<div class="spc-card" data-card="grand-canonical/langmuir" markdown="1">

$\langle n \rangle$
{: .spc-pill-label}

### Langmuir isotherm

Script: §4.5 Molecular adsorption onto a surface · Sheet 8, Exercise A
{: .spc-script}

#### Question

A surface has $N$ sites, each empty (energy $0$) or holding one molecule (energy $\epsilon$). The gas above fixes $T$ and $\mu$. What is the mean occupation $\langle n \rangle$ of a site?

#### Answer

The sites are independent, $Z_G = z_G^N$ with $z_G = 1 + e^{-\beta (\epsilon - \mu)}$, so

$$
\langle n \rangle = \frac{e^{-\beta (\epsilon - \mu)}}{z_G} = \frac{1}{e^{\beta (\epsilon - \mu)} + 1}
$$

#### Question

Express it through the pressure of the gas.

#### Hint

For an ideal gas, $\mu = k_B T \ln (p / p_0)$ with $p_0 = k_B T / \lambda^3$.

#### Answer

$e^{\beta \mu} = p / p_0$, so

$$
\langle n \rangle = \frac{p}{p + p^*}, \qquad p^* = p_0 \, e^{\beta \epsilon}
$$

Half of the sites are occupied at $p = p^*$, i.e. at $\mu = \epsilon$.

#### Question

$\langle n \rangle$ is the Fermi function. Why?

#### Answer

Each site is a single state that holds at most one particle, just like a fermionic level. Same mathematics, different physics.

#### Question

Sheet 8: now a site holds up to two molecules, with energy $\epsilon_1$ for one and $\epsilon_2 + \nu \hbar \omega$ ($\nu = 0, 1, 2, \dots$, a vibration of the pair) for two. Mean occupation of a site?

#### Hint

The sites are still independent. Sum the vibrational states of the doubly occupied site first.

#### Answer

$$
z_G = 1 + e^{-\beta (\epsilon_1 - \mu)} + \frac{e^{-\beta (\epsilon_2 - 2 \mu)}}{1 - e^{-\beta \hbar \omega}}
$$

$$
\langle n \rangle = p_1 + 2 p_2 = \frac{1}{\beta} \pdv{\ln z_G}{\mu}
$$

where $p_1$ and $p_2$ are the second and third terms divided by $z_G$. The derivative gives the same, since each power of $e^{\beta \mu}$ counts the molecules. For the whole surface, $Z_G = z_G^N$ and $\Psi = -N k_B T \ln z_G$.

#### Question

And the probability to find a site with two molecules and $\nu = 3$?

#### Answer

A single microstate of the site, so just its Boltzmann factor over $z_G$:

$$
p_{2, \nu = 3} = \frac{e^{-\beta (\epsilon_2 + 3 \hbar \omega - 2 \mu)}}{z_G}
= p_2 \left( 1 - e^{-\beta \hbar \omega} \right) e^{-3 \beta \hbar \omega}
$$

The second form reads: doubly occupied, times the probability that an oscillator is in level 3.

#### Links

- [Fermi edge](#spc:card/fermi/edge) · The same curve in chemistry: [Law of mass action](#spc:card/grand-canonical/mass-action)

</div>

<div class="spc-card" data-card="grand-canonical/low-pressure" markdown="1">

$p \ll p^*$
{: .spc-pill-label}

### Low pressure

Script: §4.5 Molecular adsorption onto a surface
{: .spc-script}

#### Question

How does $\langle n \rangle$ behave for $p \ll p^*$?

#### Answer

Linearly, $\langle n \rangle \approx p / p^* = e^{-\beta (\epsilon - \mu)}$: sites are rarely occupied and don't compete, so plain Boltzmann statistics applies.

#### Question

How does the initial slope depend on temperature for a binding site, $\epsilon < 0$?

#### Answer

$1 / p^* = e^{-\beta \epsilon} / p_0 = e^{\lvert \epsilon \rvert / k_B T} / p_0$: the colder, the more molecules stick.

</div>

<div class="spc-card" data-card="grand-canonical/saturation" markdown="1">

$p \gg p^*$
{: .spc-pill-label}

### Saturation

Script: §4.5 Molecular adsorption onto a surface · §4.3 Fluctuations
{: .spc-script}

#### Question

What happens for $p \gg p^*$?

#### Answer

$\langle n \rangle \approx 1 - p^* / p \to 1$: all sites are full, and each holds at most one molecule.

#### Question

How strongly does the occupation of a site fluctuate?

#### Answer

$\sigma_n^2 = \frac{1}{\beta} \partial_\mu \langle n \rangle = \langle n \rangle (1 - \langle n \rangle)$: largest at half filling, zero for empty and for full sites.

</div>

<div class="spc-card" data-card="grand-canonical/ensemble" markdown="1">

### The grandcanonical ensemble

Script: §4.1 Probability distribution · §4.2 Grandcanonical potential · §4.3 Fluctuations · §4.4 Ideal gas
{: .spc-script}

#### Question

A system exchanges energy and particles with a reservoir. Derive the probability of its microstate $i$.

#### Hint

As for the Boltzmann factor: expand $S_\text{res}(E_\text{tot} - E_i, N_\text{tot} - N_i)$, now with $\partial S / \partial N = -\mu / T$ as well.

#### Answer

$$
p_i = \frac{1}{Z_G} e^{-\beta (E_i - \mu N_i)}, \qquad
Z_G = \sum_i e^{-\beta (E_i - \mu N_i)} = \sum_N Z(T, V, N) \, e^{\beta \mu N}
$$

with $\Psi = -k_B T \ln Z_G = E - T S - \mu N$ and $\mathrm{d} \Psi = -S \, \mathrm{d} T - p \, \mathrm{d} V - N \, \mathrm{d} \mu$.

#### Question

Mean and variance of the particle number?

#### Answer

$\langle N \rangle = \frac{1}{\beta} \partial_\mu \ln Z_G$ and $\sigma_N^2 = \frac{1}{\beta} \partial_\mu \langle N \rangle = \frac{N^2 k_B T}{V} \kappa_T \ge 0$, with the isothermal compressibility $\kappa_T$. So $\sigma_N / \langle N \rangle \propto 1 / \sqrt{N}$.

#### Question

Work it out for the ideal gas.

#### Answer

$Z_G = \sum_N \frac{1}{N!} \left( \frac{z V}{\lambda^3} \right)^N = e^{z V / \lambda^3}$ with the fugacity $z = e^{\beta \mu}$. Then $\langle N \rangle = z V / \lambda^3$ and $\sigma_N^2 = \langle N \rangle$: Poisson statistics, and $\kappa_T = 1 / p$.

#### Question

A common pitfall: what does $-\partial_\beta \ln Z_G$ give?

#### Answer

$\langle E \rangle - \mu \langle N \rangle$, because $\beta$ also multiplies $\mu N$. Either keep $\beta \mu$ fixed while differentiating, or add $\mu \langle N \rangle$ back.

#### Links

- [Poisson distribution](#spc:card/probability/poisson)
- The same $p_i$ from maximum entropy: [Information entropy](#spc:card/probability/entropy)

</div>

<div class="spc-card" data-card="grand-canonical/mass-action" markdown="1">

### Law of mass action

Script: §4.6 Chemical reactions (with mass action kinetics)
{: .spc-script}

#### Question

What is the equilibrium condition for a reaction $0 \rightleftharpoons \sum_i \nu_i A_i$ at fixed $T$ and $p$?

#### Answer

$\mathrm{d} G = \sum_i \mu_i \, \mathrm{d} N_i = 0$ with $\mathrm{d} N_i = \nu_i \, \mathrm{d} N$ along the one reaction coordinate, so $\sum_i \nu_i \mu_i = 0$.

#### Question

Derive the law of mass action for ideal gases.

#### Hint

$\mu_i = k_B T \left[ \phi_i(T) + \ln p + \ln x_i \right]$ with the mole fractions $x_i$.

#### Answer

$\sum_i \nu_i \ln x_i = -\left( \sum_i \nu_i \right) \ln p - \sum_i \nu_i \phi_i(T)$, so

$$
\prod_i x_i^{\nu_i} = p^{-\sum_i \nu_i} K(T)
$$

#### Question

Kinetics of $A + B \rightleftharpoons C$ with rates $k_+$ and $k_-$: what is the equilibrium, and what does it have in common with adsorption?

#### Answer

$\dot{A} = k_- C - k_+ A B = 0$ gives $\frac{C}{A B} = \frac{k_+}{k_-} = \frac{1}{K_D}$. With $A + C = A_0$:

$$
C = A_0 \frac{B}{K_D + B}
$$

the form of the Langmuir isotherm, with half binding at $B = K_D$. And $\Delta G_0 = R T \ln K_D$.

</div>

<div class="spc-card" data-card="grand-canonical/fermi-trap" markdown="1">

### A two-level fermion trap

Script: §5.1 Fermions versus bosons · Sheet 8, Exercise B
{: .spc-script}

#### Question

Sheet 8: a trap has two levels, $0$ and $\epsilon$, each holding at most one (spinless) fermion; a reservoir fixes $T$ and $\mu$. List the microstates and compute $Z_G$.

#### Answer

Empty; one fermion in $0$; one in $\epsilon$; both (energy $\epsilon$, $N = 2$):

$$
Z_G = 1 + e^{\beta \mu} + e^{-\beta (\epsilon - \mu)} + e^{-\beta (\epsilon - 2\mu)}
= \left( 1 + e^{\beta \mu} \right) \left( 1 + e^{-\beta (\epsilon - \mu)} \right)
$$

#### Question

Why does it factorize? What are $\langle N \rangle$ and $\sigma_N^2$?

#### Answer

The levels are independent, so $Z_G$ is a product over levels. With $p_0 = \frac{1}{e^{-\beta \mu} + 1}$ and $p_1 = \frac{1}{e^{\beta (\epsilon - \mu)} + 1}$:

$$
\langle N \rangle = p_0 + p_1, \qquad \sigma_N^2 = p_0 (1 - p_0) + p_1 (1 - p_1)
$$

#### Question

Evaluate both for $\beta \epsilon \to \infty$ at $\mu = \epsilon / 2$.

#### Answer

$p_0 \approx 1 - e^{-\beta \epsilon / 2}$ and $p_1 \approx e^{-\beta \epsilon / 2}$, so $\langle N \rangle \to 1$ and $\sigma_N^2 \approx 2 e^{-\beta \epsilon / 2} \to 0$: exactly one fermion, in the lower level.

#### Links

- [Occupation numbers](#spc:card/fermi/occupation-numbers)

</div>

<!-- Cards: Ideal Fermi fluid -->

<div class="spc-card" data-card="fermi/sea" markdown="1">

$T = 0$
{: .spc-pill-label}

### Fermi sea and Fermi energy

Script: §5.4 The ideal Fermi fluid (Fermi energy)
{: .spc-script}

#### Question

How are the states occupied at $T = 0$?

#### Answer

$n(\epsilon) = \Theta(\mu - \epsilon)$: by Pauli, one fermion per state, and all states up to $\mu = \epsilon_F$ are filled, none above.

#### Question

Derive $\epsilon_F$ for spin-$\frac{1}{2}$ fermions with density $\rho = N / V$.

#### Hint

Count the states inside the Fermi sphere of radius $p_F$.

#### Answer

$N = 2 \frac{V}{h^3} \frac{4 \pi}{3} p_F^3$, so $p_F = \hbar (3 \pi^2 \rho)^{1/3}$ and

$$
\epsilon_F = \frac{\hbar^2}{2m} (3 \pi^2 \rho)^{2/3}
$$

#### Question

Typical values, and what follows?

#### Answer

About $10 \, \mathrm{eV}$ for electrons in metals, $\gg k_B T \approx \frac{1}{40} \, \mathrm{eV}$ at room temperature: $T_F \sim 10^5 \, \mathrm{K}$, so they are deep in the quantum regime. White dwarfs $\sim 1 \, \mathrm{MeV}$, nuclei $35 \, \mathrm{MeV}$, ³He $10^{-4} \, \mathrm{eV}$.

#### Question

What is the mean energy per particle at $T = 0$?

#### Answer

With $D(\epsilon) \propto \sqrt{\epsilon}$: $\frac{E_0}{N} = \frac{\int_0^{\epsilon_F} \epsilon^{3/2} \, \mathrm{d} \epsilon}{\int_0^{\epsilon_F} \epsilon^{1/2} \, \mathrm{d} \epsilon} = \frac{3}{5} \epsilon_F$.

</div>

<div class="spc-card" data-card="fermi/edge" markdown="1">

Fermi edge
{: .spc-pill-label}

### The Fermi edge at $T > 0$

Script: §5.1 Fermions versus bosons · §5.4 The ideal Fermi fluid
{: .spc-script}

#### Question

Write down the Fermi function. Which symmetry does it have?

#### Answer

$n(\epsilon) = \frac{1}{e^{\beta (\epsilon - \mu)} + 1}$, with $n(\mu) = \frac{1}{2}$ and $1 - n(\mu + \delta) = n(\mu - \delta)$: there are as many particles above $\mu$ as holes below it.

#### Question

How wide is the edge?

#### Answer

A few $k_B T$: $n = 0.5 \pm 0.23$ at $\epsilon = \mu \mp k_B T$, and $0.5 \pm 0.45$ at $\mu \mp 3 k_B T$. Only a fraction $\sim k_B T / \epsilon_F$ of the particles can be excited at all.

#### Question

How does $\mu$ change with $T$ at fixed $N$, and why?

#### Answer

$$
\mu = \epsilon_F \left[ 1 - \frac{\pi^2}{12} \left( \frac{k_B T}{\epsilon_F} \right)^2 \right]
$$

$D(\epsilon)$ grows with $\epsilon$: the symmetric smearing would put more particles above $\mu$ than it removes below, so $\mu$ must drop to keep $N$ fixed.

#### Links

- [Particle–hole symmetry](#spc:card/fermi/holes)

</div>

<div class="spc-card" data-card="fermi/tail" markdown="1">

$\epsilon - \mu \gg k_B T$
{: .spc-pill-label}

### Boltzmann tail

Script: §5.1 Fermions versus bosons (fugacity) · §5.6 Classical limit
{: .spc-script}

#### Question

What does the Fermi function become for $\epsilon - \mu \gg k_B T$?

#### Answer

$e^{-\beta (\epsilon - \mu)}$: the Maxwell–Boltzmann distribution. With $x = \beta (\epsilon - \mu)$, Fermi $\frac{1}{e^x + 1}$, Bose $\frac{1}{e^x - 1}$ and classical $e^{-x}$ all agree for $x \gg 1$: when occupations are small, Pauli exclusion doesn't matter.

#### Question

When is a whole gas classical?

#### Answer

When every state is sparsely occupied: fugacity $z = e^{\beta \mu} \ll 1$, i.e. $\rho \lambda^3 \ll 1$. The particles are then much farther apart than their thermal wavelength.

#### Links

- [Classical limit](#spc:card/bose/classical-limit) · [Wien's tail](#spc:card/black-body/wien)

</div>

<div class="spc-card" data-card="fermi/heat-low" markdown="1">

$T \ll T_F$
{: .spc-pill-label}

### Linear heat capacity

Script: §5.4 The ideal Fermi fluid (specific heat)
{: .spc-script}

#### Question

How does $C$ behave for $T \ll T_F$?

#### Answer

$$
C = \frac{\pi^2}{3} N k_B^2 D(\epsilon_F) \, T = \frac{\pi^2}{2} N k_B \frac{k_B T}{\epsilon_F}
$$

using $D(\epsilon_F) = \frac{3}{2 \epsilon_F}$ per particle.

#### Question

Explain the linear law without calculation.

#### Answer

Only particles within $\sim k_B T$ of the edge can be excited: a fraction $\sim k_B T / \epsilon_F$, each gaining $\sim k_B T$. So $E - E_0 \sim N (k_B T)^2 / \epsilon_F$ and $C \sim N k_B \cdot k_B T / \epsilon_F$.

#### Question

What is the key step of the Sommerfeld expansion?

#### Answer

$$
\int_0^\infty f(\epsilon) \, n(\epsilon) \, \mathrm{d} \epsilon = \int_0^\mu f(\epsilon) \, \mathrm{d} \epsilon + \frac{\pi^2}{6} (k_B T)^2 f'(\mu) + \dots
$$

The difference $n - \Theta(\mu - \epsilon)$ is odd around $\mu$, so only odd terms of the Taylor series of $f$ survive.

#### Question

A metal has $C = a T + b T^3$ at low $T$. How do you read off $\epsilon_F$ and $\theta_D$?

#### Answer

Plot $C / T$ against $T^2$: a straight line. The intercept $a \propto 1 / \epsilon_F$ comes from the electrons, the slope $b \propto 1 / \theta_D^3$ from the phonons. The electrons win only below a few kelvins.

#### Links

- [Debye's $T^3$ law](#spc:card/debye/heat-low)

</div>

<div class="spc-card" data-card="fermi/heat-curve" markdown="1">

$C(T)$
{: .spc-pill-label}

### The full solution

Script: §5.4 The ideal Fermi fluid (full solution)
{: .spc-script}

#### Question

How does one get the whole curve, not just its limits?

#### Answer

From the grandcanonical potential with the fugacity $z = e^{\beta \mu}$:

$$
N = \frac{2V}{\lambda^3} f_{3/2}(z), \qquad E = \frac{3}{2} k_B T \frac{2V}{\lambda^3} f_{5/2}(z)
$$

The first fixes $z(T)$ for given $N$, and then

$$
\frac{C}{N k_B} = \frac{15}{4} \frac{f_{5/2}(z)}{f_{3/2}(z)} - \frac{9}{4} \frac{f_{3/2}(z)}{f_{1/2}(z)}
$$

The plot solves this numerically.

#### Question

What are the functions $f_\nu$, and how do they differ from the Bose functions $g_\nu$?

#### Answer

$f_\nu(z) = \sum_{\alpha \ge 1} (-1)^{\alpha + 1} z^\alpha / \alpha^\nu$ (for $z \le 1$, else as an integral), while $g_\nu(z) = \sum_l z^l / l^\nu$. The alternating sign comes from the $+1$ in $\frac{1}{e^x + 1}$.

#### Question

$\mu$ crosses zero at $T_0 \approx 0.989 \, T_F$. What does that mark?

#### Answer

The crossover: below, $\mu > 0$ and the gas is degenerate; above, $\mu < 0$ and falls towards $-\infty$, the classical regime.

</div>

<div class="spc-card" data-card="fermi/heat-high" markdown="1">

$T \gg T_F$
{: .spc-pill-label}

### Classical limit

Script: §5.4 The ideal Fermi fluid · §5.6 Classical limit
{: .spc-script}

#### Question

What is $C$ for $T \gg T_F$?

#### Answer

$\frac{3}{2} N k_B$: for $z \to 0$, $f_\nu(z) \approx z$, and $\frac{15}{4} - \frac{9}{4} = \frac{3}{2}$.

#### Question

Is the pressure of a Fermi gas higher or lower than that of a classical gas at the same $T$ and density?

#### Answer

Higher: Pauli exclusion acts like a repulsion, $E > \frac{3}{2} N k_B T$ and $p = \frac{2}{3} E / V$. Since $E$ approaches the classical value from above, $C$ approaches $\frac{3}{2} N k_B$ from below. For bosons it is the other way round.

#### Links

- [Bose gas at high $T$](#spc:card/bose/heat-high)

</div>

<div class="spc-card" data-card="fermi/pressure" markdown="1">

### Fermi pressure

Script: §5.4 The ideal Fermi fluid (Fermi pressure) · Sheet 9, Exercise B
{: .spc-script}

#### Question

All levels scale like $\epsilon_k \propto V^{-2/3}$. What pressure follows?

#### Answer

$p = -\partial E / \partial V = \frac{2}{3} E / V$ at fixed occupations.

#### Question

And at $T = 0$?

#### Answer

With $E_0 = \frac{3}{5} N \epsilon_F$:

$$
p = \frac{2}{5} \rho \, \epsilon_F = \frac{(3 \pi^2)^{2/3}}{5} \frac{\hbar^2}{m} \rho^{5/3}
$$

Nonzero without any thermal motion: it comes from the Pauli principle.

#### Question

Where does it matter?

#### Answer

It makes matter incompressible. It holds up white dwarfs against gravity (electrons; the light mass gives a large pressure) and neutron stars (neutrons). Not the sun: there, ordinary thermal pressure at $\sim 10^7 \, \mathrm{K}$ does the job.

#### Question

Sheet 9: what are $\langle N \rangle$ and $\langle E \rangle$ of an ultrarelativistic Fermi fluid, $\epsilon = p c$, at $T = 0$?

#### Hint

All states with $p \le \mu / c$ are filled.

#### Answer

With the spin degeneracy $g_s$:

$$
\langle N \rangle = g_s \frac{V}{h^3} \int_0^{\mu / c} 4 \pi p^2 \, \mathrm{d} p = g_s \frac{4 \pi V}{3 h^3} \left( \frac{\mu}{c} \right)^3
$$

$$
\langle E \rangle = g_s \frac{V}{h^3} \int_0^{\mu / c} 4 \pi p^2 \, p c \, \mathrm{d} p = \frac{3}{4} \langle N \rangle \, \mu
$$

$\frac{3}{4}$ instead of $\frac{3}{5}$: with $D(\epsilon) \propto \epsilon^2$ instead of $\sqrt{\epsilon}$, more of the states lie close to the Fermi energy.

#### Question

What does that change for the pressure, and for a heavy white dwarf?

#### Answer

Now $\epsilon \propto V^{-1/3}$, so $p = \frac{1}{3} E / V = \frac{1}{4} \rho \mu \propto \rho^{4/3}$, softer than $\rho^{5/3}$. In a heavy star, the electrons become relativistic, and this pressure grows no faster than gravity when the star shrinks. That sets a maximum mass for white dwarfs, the Chandrasekhar limit ($\approx 1.4$ solar masses).

#### Links

- [Radiation pressure and the ultrarelativistic gas](#spc:card/black-body/pressure)

</div>

<div class="spc-card" data-card="fermi/holes" markdown="1">

### Particle–hole symmetry

Script: §5.1 Fermions versus bosons · §5.2 Calculating with occupation numbers · Sheet 9, Exercise A
{: .spc-script}

#### Question

Sheet 9: spin-$\frac{1}{2}$ fermions can occupy $M$ energy levels $\epsilon_i$. What is the grandcanonical partition sum?

#### Hint

How many states does each level have?

#### Answer

Each level has two states, spin up and down, and every state is independent:

$$
Z_G = \prod_{i = 1}^M \left( 1 + e^{-\beta (\epsilon_i - \mu)} \right)^2
$$

#### Question

A hole is an empty state. How is it distributed?

#### Answer

$1 - n(\epsilon) = \frac{1}{e^{\beta (\mu - \epsilon)} + 1}$: again a Fermi function, for the energy $-\epsilon$ and the chemical potential $-\mu$. On average there are $2M - \langle N \rangle$ holes.

#### Question

Sheet 9: show that $\langle N \rangle$ particles have the same thermodynamics as $2M - \langle N \rangle$ holes with chemical potential $-\mu$ on the levels $-\epsilon_i$.

#### Hint

$1 + e^{-x} = e^{-x} \left( 1 + e^x \right)$

#### Hint

Insert it into $F = -k_B T \ln Z_G + \mu \langle N \rangle$.

#### Answer

Pulling out the factors gives $\ln Z_G = -2 \beta \sum_i (\epsilon_i - \mu) + \ln Z_G^\text{h}$, where $Z_G^\text{h}$ is the partition sum of the holes. So

$$
F = 2 \sum_i \epsilon_i \underbrace{- \, k_B T \ln Z_G^\text{h} + (-\mu) \left( 2M - \langle N \rangle \right)}_{F_\text{h}}
$$

$F$ and $F_\text{h}$ differ only by the energy of the completely filled levels, which is constant for given levels $\epsilon_i$. So $S = -\partial F / \partial T$ and $C$ are the same.

#### Question

Where is that useful?

#### Answer

When a band is almost full: a few holes are easier to describe than very many electrons. That is how one treats the valence band of a semiconductor, where holes carry the current like positive charges.

#### Links

- [Fermi edge](#spc:card/fermi/edge) · [Occupation numbers](#spc:card/fermi/occupation-numbers)

</div>

<div class="spc-card" data-card="fermi/counting" markdown="1">

### Fermions versus bosons

Script: §5.1 Fermions versus bosons
{: .spc-script}

#### Question

Two identical particles, two single-particle states. How many states are there for classical particles, fermions and bosons?

#### Answer

Classical (distinguishable): $2^2 = 4$, "corrected" by $1/2!$: 2. Fermions: 1 (one particle in each state). Bosons: 3 (both in state 1, both in state 2, one in each).

#### Question

The states have energies $0$ and $\epsilon$. Write the three canonical partition sums.

#### Answer

$$
Z_F = e^{-\beta \epsilon}, \qquad
Z_B = 1 + e^{-\beta \epsilon} + e^{-2 \beta \epsilon}, \qquad
Z_M = \frac{1 + 2 e^{-\beta \epsilon} + e^{-2 \beta \epsilon}}{2}
$$

The $1 / N!$ is not exact: it wrongly halves the doubly occupied states.

#### Question

When do all three agree?

#### Answer

When double occupation is rare (high $T$, low density): then only the "one in each" states matter, and all three counts give the same. That's the classical limit with corrected counting.

#### Question

Which rule is behind the difference?

#### Answer

Particles with half-integer spin (fermions) have wave functions that are antisymmetric under exchange, which forbids two in the same state. Integer spin (bosons): symmetric. The link between spin and statistics is the spin-statistics theorem.

</div>

<div class="spc-card" data-card="fermi/occupation-numbers" markdown="1">

### Occupation numbers

Script: §5.2 Calculating with occupation numbers
{: .spc-script}

#### Question

Write $N$ and $E$ in terms of occupation numbers.

#### Answer

$N = \sum_k n_k$ and $E = \sum_k n_k \epsilon_k$, with $n_k \in \{0, 1\}$ for fermions and $n_k \in \{0, 1, 2, \dots\}$ for bosons.

#### Question

Why is the grandcanonical ensemble so much easier here?

#### Hint

What does a fixed $N$ do to the $n_k$?

#### Answer

At fixed $N$, the $n_k$ are coupled through $\sum_k n_k = N$. Summing over all $N$ lifts this constraint, and $Z_G$ factorizes into independent states:

$$
Z_G = \prod_k z_k, \qquad z_k = 1 + e^{-\beta (\epsilon_k - \mu)} \;\text{(F)}, \qquad z_k = \frac{1}{1 - e^{-\beta (\epsilon_k - \mu)}} \;\text{(B)}
$$

#### Question

What is the mean occupation?

#### Answer

$$
\langle n_k \rangle = \frac{1}{\beta} \partial_\mu \ln z_k = \frac{1}{e^{\beta (\epsilon_k - \mu)} \pm 1}
$$

The whole difference between fermions and bosons is this sign.

</div>

<!-- Cards: Ideal Bose fluid -->

<div class="spc-card" data-card="bose/condensate" markdown="1">

$N_0 / N$
{: .spc-pill-label}

### Condensate fraction

Script: §5.5 The ideal Bose fluid
{: .spc-script}

#### Question

What fraction of the atoms is in the ground state below $T_c$?

#### Answer

$$
\frac{N_0}{N} = 1 - \left( \frac{T}{T_c} \right)^{3/2}
$$

#### Question

Derive it.

#### Hint

Below $T_c$, $\mu = 0$, and the excited states can hold at most $\frac{V}{\lambda^3} \zeta(3/2)$ atoms.

#### Answer

$N_e = \frac{V}{\lambda^3} \zeta(3/2) \propto T^{3/2}$, and at $T_c$ this equals $N$. So $N_e = N (T / T_c)^{3/2}$, and the rest, $N_0 = N - N_e$, sits in the ground state.

#### Question

The integral over $D(\epsilon) \propto \sqrt{\epsilon}$ misses the ground state. Why may we add it by hand?

#### Answer

In the integral, the single state at $\epsilon = 0$ has zero weight, although its occupation $z / (1 - z)$ diverges for $z \to 1$. A single state holding a macroscopic number of atoms has to be counted separately: $N = N_0 + N_e$.

</div>

<div class="spc-card" data-card="bose/critical" markdown="1">

$T_c$
{: .spc-pill-label}

### Critical temperature

Script: §5.5 The ideal Bose fluid · Sheet 10, Exercise A
{: .spc-script}

#### Question

$N = \frac{V}{\lambda^3} g_{3/2}(z)$. What happens when you cool at fixed density?

#### Answer

$\lambda$ grows, so $g_{3/2}(z) = \rho \lambda^3$ has to grow, and $z \to 1$ ($\mu \to 0^-$). But $g_{3/2}$ is bounded: $g_{3/2}(1) = \zeta(3/2) \approx 2.612$.

#### Question

So what is $T_c$?

#### Answer

$\rho \lambda_c^3 = \zeta(3/2)$, i.e.

$$
k_B T_c = \frac{2 \pi \hbar^2}{m} \left( \frac{\rho}{\zeta(3/2)} \right)^{2/3}
$$

For ⁴He this gives $3.1 \, \mathrm{K}$; the observed λ transition to superfluidity is at $2.17 \, \mathrm{K}$, the rest is interactions.

#### Question

Why must $\mu \le 0$ for bosons (with $\epsilon \ge 0$)?

#### Answer

$\frac{1}{e^{\beta (\epsilon - \mu)} - 1}$ must be positive and finite for every state, including $\epsilon = 0$. Fermions have no such bound.

#### Question

Where does $g_{3/2}$ come from?

#### Answer

Expand $\frac{1}{e^x - 1} = \sum_{l \ge 1} e^{-l x}$. Each term gives a Gaussian momentum integral $\frac{V}{\lambda^3 l^{3/2}} z^l$.


#### Question
Sheet 10: is there a condensate in two dimensions, for $\epsilon = p^2 / 2m$ and for $\epsilon = c p$?
#### Hint
Is the number of particles in excited states still bounded as $z \to 1$? In 2D, $\frac{A}{h^2} \, \mathrm{d}^2 p = \frac{2 \pi A}{h^2} \, p \, \mathrm{d} p$.
#### Answer
For $\epsilon = p^2 / 2m$: $N = \frac{A}{\lambda^2} g_1(z) = -\frac{A}{\lambda^2} \ln(1 - z)$, which diverges as $z \to 1$. Any density fits into the excited states, so there is no condensate at $T > 0$.

For $\epsilon = c p$: $N = 2 \pi A \left( \frac{k_B T}{h c} \right)^2 g_2(z)$, and $g_2(1) = \zeta(2) = \pi^2 / 6$ is finite. So there is a condensate below
$$
k_B T_c = h c \sqrt{\frac{\rho}{2 \pi \, \zeta(2)}}
$$
What matters is whether the density of states $D(\epsilon)$ vanishes fast enough at $\epsilon \to 0$.

</div>

<div class="spc-card" data-card="bose/above" markdown="1">

$T > T_c$
{: .spc-pill-label}

### Above $T_c$

Script: §5.5 The ideal Bose fluid · §5.6 Classical limit · Sheet 10, Exercise 1
{: .spc-script}

#### Question

What does $\mu$ do above $T_c$?

#### Answer

It is negative and falls towards $-\infty$ at high $T$, where $z \approx \rho \lambda^3 \ll 1$: the classical gas. No condensate.

#### Question

Is the pressure higher or lower than for a classical gas at the same $T$ and density?

#### Answer

Lower: bosons bunch together, as if they attracted each other.

#### Question

Sheet 10: which equation fixes $\mu(T)$ above $T_c$, at a fixed density $\rho$?

#### Hint

All particles are in excited states, $\rho \lambda^3 = g_{3/2}(z)$. Compare with the same equation at $T_c$.

#### Answer

At $T_c$, $z = 1$ and $\rho \lambda_c^3 = \zeta(3/2)$. With $\lambda^3 \propto T^{-3/2}$ and $\alpha = -\beta \mu \ge 0$:

$$
g_{3/2}(e^{-\alpha}) = \zeta(3/2) \left( \frac{T_c}{T} \right)^{3/2}
$$

#### Question

Just above $T_c$, $\alpha$ is small. Why can't you simply Taylor-expand $g_{3/2}(e^{-\alpha})$ in $\alpha$?

#### Hint

$z \, \partial_z \, g_\nu(z) = g_{\nu - 1}(z)$

#### Answer

The slope is $\partial_\alpha g_{3/2}(e^{-\alpha}) = -g_{1/2}(e^{-\alpha})$, and at $\alpha = 0$ the sum $g_{1/2}(1) = \sum_k 1 / \sqrt{k}$ diverges. The function starts with an infinite slope, like a square root.

#### Question

How does $g_{1/2}(e^{-\alpha})$ diverge, and what does that give for $g_{3/2}$?

#### Hint

Use $g_{1/2}(e^{-\alpha}) = \frac{1}{\sqrt{\pi}} \int_0^\infty \frac{x^{-1/2}}{e^{x + \alpha} - 1} \, \mathrm{d} x$. Which $x$ make it large when $\alpha \to 0$?

#### Answer

Small $x \sim \alpha$: for $\alpha = 0$, the integrand would grow like $x^{-3/2}$ there, which is not integrable. So $e^{x + \alpha} - 1 \approx x + \alpha$, and

$$
g_{1/2}(e^{-\alpha}) \approx \frac{1}{\sqrt{\pi}} \int_0^\infty \frac{x^{-1/2}}{x + \alpha} \, \mathrm{d} x = \sqrt{\frac{\pi}{\alpha}}
$$

Integrating the slope from $0$ to $\alpha$ gives $g_{3/2}(e^{-\alpha}) = \zeta(3/2) - 2 \sqrt{\pi \alpha} + \mathcal{O}(\alpha)$.

#### Question

So how does $\mu$ go to $0$ as $T \to T_c^+$?

#### Hint

Combine the two results and expand in $t = (T - T_c) / T_c$.

#### Answer

With $(T_c / T)^{3/2} \approx 1 - \frac{3}{2} t$: $2 \sqrt{\pi \alpha} = \frac{3}{2} \zeta(3/2) \, t$, so

$$
\mu \approx -\frac{9 \, \zeta(3/2)^2}{16 \pi} \, k_B T_c \, t^2
$$

Quadratic in $t$: $\mu$ and its slope are continuous at $T_c$, but not its second derivative.

</div>

<div class="spc-card" data-card="bose/heat-low" markdown="1">

$T < T_c$
{: .spc-pill-label}

### Heat capacity below $T_c$

Script: §5.5 The ideal Bose fluid
{: .spc-script}

#### Question

What is $C$ below $T_c$?

#### Answer

$$
C = \frac{15}{4} \frac{\zeta(5/2)}{\zeta(3/2)} N k_B \left( \frac{T}{T_c} \right)^{3/2}
$$

#### Question

Derive it.

#### Answer

$E = \frac{3}{2} k_B T \frac{V}{\lambda^3} g_{5/2}(z)$ with $z = 1$; the condensate carries no energy. With $\lambda^{-3} \propto T^{3/2}$, $E \propto T^{5/2}$, so $C = \frac{5}{2} E / T$.

#### Question

Compare with the $T^3$ of phonons and photons.

#### Answer

Same logic: excitations with $\epsilon \lesssim k_B T$ count, each with $\sim k_B T$. With $D \propto \sqrt{\epsilon}$ there are $\propto T^{3/2}$ of them, so $E \propto T^{5/2}$; with $D \propto \epsilon^2$, $E \propto T^4$.

#### Links

- [Debye's $T^3$ law](#spc:card/debye/heat-low)

</div>

<div class="spc-card" data-card="bose/cusp" markdown="1">

$T = T_c$
{: .spc-pill-label}

### The cusp at $T_c$

Script: §5.5 The ideal Bose fluid
{: .spc-script}

#### Question

What is $C$ at $T_c$?

#### Answer

$$
C(T_c) = \frac{15}{4} \frac{\zeta(5/2)}{\zeta(3/2)} N k_B \approx 1.925 \, N k_B
$$

more than the classical $\frac{3}{2} N k_B$.

#### Question

Is $C$ continuous at $T_c$?

#### Answer

Yes, $E$ and $C$ are continuous, only the slope of $C$ jumps. Above $T_c$,

$$
\frac{C}{N k_B} = \frac{15}{4} \frac{g_{5/2}(z)}{g_{3/2}(z)} - \frac{9}{4} \frac{g_{3/2}(z)}{g_{1/2}(z)}
$$

and $g_{1/2}(z) \to \infty$ for $z \to 1$, so the second term vanishes at $T_c$ and both formulas meet. A phase transition: the condensate fraction is the order parameter.

</div>

<div class="spc-card" data-card="bose/heat-high" markdown="1">

$T \gg T_c$
{: .spc-pill-label}

### Classical limit

Script: §5.5 The ideal Bose fluid · §5.6 Classical limit
{: .spc-script}

#### Question

What is $C$ for $T \gg T_c$?

#### Answer

$\frac{3}{2} N k_B$: for $z \to 0$, $g_\nu(z) \approx z$, and $\frac{15}{4} - \frac{9}{4} = \frac{3}{2}$.

#### Question

From which side does $C$ approach it, and why?

#### Answer

From above. Bosons have less energy than a classical gas, $E = \frac{3}{2} N k_B T \, g_{5/2} / g_{3/2} < \frac{3}{2} N k_B T$, and catch up at high $T$, so $C$ must be larger on the way. Fermions do the opposite.

#### Links

- [Fermi gas at high $T$](#spc:card/fermi/heat-high)

</div>

<div class="spc-card" data-card="bose/trap" markdown="1">

### Condensates in atom traps

Script: §5.5 The ideal Bose fluid (ultracold atoms)
{: .spc-script}

#### Question

Atoms in a 3D harmonic trap. What are the levels, and what is $\mu$ at condensation?

#### Answer

$\epsilon = \hbar \omega \left( n_x + n_y + n_z + \frac{3}{2} \right)$, and condensation happens at $\mu_c = \epsilon_{000} = \frac{3}{2} \hbar \omega$.

#### Question

Derive $T_c$.

#### Hint

Measure energies from the ground state and turn the three sums into integrals.

#### Answer

$N_e = \sum \frac{1}{e^{\beta \hbar \omega (n_x + n_y + n_z)} - 1} \approx \sum_{l \ge 1} \left( \frac{k_B T}{l \hbar \omega} \right)^3 = \zeta(3) \left( \frac{k_B T}{\hbar \omega} \right)^3$. Condensation sets in when $N_e$ reaches $N$:

$$
T_c = \frac{\hbar \omega}{k_B} \left( \frac{N}{\zeta(3)} \right)^{1/3}, \qquad \frac{N_0}{N} = 1 - \left( \frac{T}{T_c} \right)^3
$$

#### Question

How cold is that?

#### Answer

With $\hbar \omega \approx 10^{-8} \, k_B \mathrm{K}$ and $N = 4 \cdot 10^4$: $T_c \approx 3 \cdot 10^{-7} \, \mathrm{K}$. First achieved in 1995 with rubidium (Nobel Prize 2001: Cornell, Wieman, Ketterle).

</div>

<div class="spc-card" data-card="bose/classical-limit" markdown="1">

### Classical limit

Script: §5.6 Classical limit · Sheet 9, Exercise 1
{: .spc-script}

#### Question

When do Fermi and Bose fluids become classical?

#### Answer

For $z = e^{\beta \mu} \ll 1$ ($\mu \to -\infty$): then $\frac{1}{e^{\beta (\epsilon - \mu)} \pm 1} \to e^{\beta \mu} e^{-\beta \epsilon}$ for all $\epsilon \ge 0$.

#### Question

Compute $N$ and $E$ in this limit.

#### Answer

With degeneracy $g$: $N = g \frac{V}{\lambda^3} e^{\beta \mu}$ and $E = \frac{3}{2} k_B T \, g \frac{V}{\lambda^3} e^{\beta \mu} = \frac{3}{2} N k_B T$, the classical ideal gas.

#### Question

What does the boundary $z \approx 1$ mean physically, and what does it say about the $1 / N!$?

#### Answer

$\rho \lambda^3 \approx 1$: the particles are as close as their thermal wavelength, so their wave packets overlap. At lower density or higher $T$, the gas is classical, and it agrees with the quantum result only with the corrected counting $1 / N!$.


#### Question
Sheet 9: what is the first quantum correction to $p V = N k_B T$?
#### Hint
Expand $\ln \left( 1 \pm z e^{-\beta p^2 / 2m} \right)$ in $\Psi$ to second order in $z$, compute $N = -\partial_\mu \Psi$, and eliminate $z$ in favor of $u = \rho \lambda^3 / g_s$.
#### Answer
$p V = -\Psi = g_s \frac{V}{\lambda^3} k_B T \left( z \mp \frac{z^2}{2^{5/2}} \right)$ and $u = z \mp \frac{z^2}{2^{3/2}}$, so $z = u \pm \frac{u^2}{2^{3/2}}$ and
$$
p V = N k_B T \left( 1 \pm \frac{\rho \lambda^3}{2^{5/2} \, g_s} + \dots \right)
$$
(upper sign fermions). Fermions push harder (Pauli), bosons less. The correction is small in $\rho \lambda^3$, and the spin degeneracy $g_s$ weakens it: more internal states, fewer particles per state.

#### Links

- [Equations of state](#spc:card/ideal-gas/states) · [Fermions versus bosons](#spc:card/fermi/counting)

</div>
