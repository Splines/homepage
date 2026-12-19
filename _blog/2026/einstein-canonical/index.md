---
layout: page
draft: true
permalink: /blog/drafts/013be4326c
title: "Einstein solid: Harmonic oscillator in the canonical ensemble"
title_on_page: "Einstein solid:<br> Harmonic oscillators in the canonical ensemble"
katex:
  enabled: true
  macros:
    \dv: '\frac{\mathrm{d}#1}{\mathrm{d}#2}'
    \pdv: '\frac{\partial #1}{\partial #2}'
    \hl: '\textcolor{2f6b8a}{#1}'
custom_css: /blog/2026/einstein-canonical/einstein-canonical.css
vite_entrypoint: main.ts
table_of_contents: true
---

In 1907, Albert Einstein published his paper ["Die Plancksche Theorie der Strahlung und die Theorie der spezifischen Wärme"](https://zenodo.org/records/1424081), where he introduced a model for the vibrational modes in a crystal (p. 184):

> Die einfachste Vorstellung, die man sich über die Wärmebewegung in festen Körpern bilden kann, ist die, daß die einzelnen in denselben enthaltenen Atome Sinusschwingungen um Gleichgewichtslagen ausführen.

> Translated: The simplest way to conceptualize thermal motion in solids is to imagine that the individual atoms within them oscillate sinusoidally around their equilibrium positions.

Furthermore (p. 185, $n$ changed to the modern $N_A$):

> Wenn wir die Träger der Wärme in festen Körpern als periodisch schwingende Gebilde ansehen [...], dürfen wir nach der Planckschen Theorie der Strahlung nicht erwarten, daß die spezifische Wärme stets den Wert $5,94\,N_A$ besitze.

> Translated: If we regard the carriers of heat in solids as periodically oscillating entities [...], then, according to Planck’s theory of radiation, we cannot expect the specific heat to always have the value $5.94\,N_A$.

This is to be understood as a critique of the Dulong–Petit law, which states that the molar specific heat of a solid is $C = 3 N_A k_B = \text{const.}$ But in experiments, the specific heat of solids was observed to decrease at low temperatures. **With Einstein's new model, we get an explicit temperature dependence of the specific heat and recover the Dulong–Petit law in the high-temperature limit**. Let's see how it works.


## Dulong–Petit law from the classical harmonic oscillator

In Einstein's model, each atom in the crystal vibrates with one fixed frequency $\omega$ around its equilibrium position in all three spatial dimensions. That is, we consider the solid as a collection of $N = 3 N_A$ independent harmonic oscillators, each vibrating with the same frequency $\omega$ (one harmonic oscillator for each spatial dimension per atom).

These model assumptions alone would still result in the Dulong–Petit law. Classically, the Hamiltonian for the 1D oscillator is given by

$$
\begin{align*}
  \cal{H} = \frac{p^2}{2m} + \frac{1}{2} m \omega^2 x^2
\end{align*}
$$

i.e. the sum of kinetic and potential energy. Each quadratic term in the Hamiltonian carries mean energy $k_B T / 2$ according to the equiparition theorem. We can also check this with the classical partition function of one oscillator:

$$
\begin{align*}
  z_\text{classic}
  &= \frac{1}{h} \int_{-\infty}^\infty \int_{-\infty}^\infty e^{-\beta \cal{H}(x, p)} \,\mathrm{d}x \,\mathrm{d}p
  = \frac{1}{h} \sqrt{\frac{2 \pi m}{\beta}} \sqrt{\frac{2 \pi}{\beta m \omega^2}}
  = \frac{2 \pi}{h \beta \omega}
  = \frac{1}{\beta \hbar \omega}
\end{align*}
$$

with $\beta \coloneqq 1 / (k_B T)$. The oscillators sit at fixed lattice sites, and are independent, so the partition function of the whole system is $Z = (z_\text{classic})^N$. For the mean energy, we then get

$$
\begin{align*}
  E &= -\partial_\beta \ln Z = - \partial_\beta \ln (z_\text{classic})^N
  = - N \partial_\beta \ln z_\text{classic}\\
  &= N \partial_\beta \ln(\beta \hbar \omega)
  = \frac{N}{\beta}
  = N k_B T
\end{align*}
$$ <eq:energy-classic>

So $ E = N k_B T$ for $N$ oscillators, just as expected from the equipartition theorem since we have $2 \cdot k_B T / 2 = k_B T$ per oscillator for the two quadratic terms in the Hamiltonian. With $ N = 3 N_A$, we get $E = 3 N_A k_B T$ for one mole, and thus

$$
\begin{align*}
  C = \pdv{E}{T} = 3 N_A k_B = \text{const.}
\end{align*}
$$

which is the Dulong–Petit law. In this classical model, the specific heat is independent of temperature and does not drop at low temperatures.


## Einstein model: harmonic oscillator + quantization

Instead, what is missing is the quantization of the energy states. Earlier in 1900, Planck had derived his radiation law for black bodies by assuming that the oscillators in the walls of the cavity can only take on energies that are integer multiples of $h \nu = \hbar \omega$. Einstein used this to state (p. 183, $(R/N) \beta \nu$ changed to modern notation $\hbar \omega$):

> Aus dem Vorhergehenden geht klar hervor, in welchem Sinne die molekular-kinetische Theorie der Wärme modifiziert werden muß, um mit dem Verteilungsgesetz der schwarzen Strahlung in Einklang gebracht zu werden. Während man sich nämlich bisher die molekularen Bewegungen genau denselben Gesetzmäßigkeiten unterworfen dachte, welche für die Bewegungen der Körper unserer Sinnenwelt gelten [...], sind wir nun genötigt für schwingungsfähige Ionen bestimmter Frequenz, die einen Energieaustausch zwischen Materie und Strahlung vermitteln können, die Annahme zu machen, daß die Mannigfaltigkeit der Zustände, welche sie anzunehmen vermögen, eine geringere sei als bei den Körpern unserer Erfahrung. Wir mußten ja annehmen, daß der Mechanismus der Energieübertragung ein solcher sei, daß die Energie des Elementargebildes ausschließlich die Werte 0, $\hbar \omega$, $2 \hbar \omega$ etc. annehmen könne.

> Translated: It is clear from the foregoing in what sense the molecular-kinetic theory of heat must be modified in order to be made consinstent with the distribution law of blackbody radiation. For while it was previously thought that molecular motions were subject to exactly the same laws that govern the motions of bodies in our sensory world [...], we are now obliged, in the case of oscillating ions of a certain frequency that can mediate an energy exchange between matter and radiation, to assume that the number of states they are capable of assuming is smaller than that of the bodies we experience. After all, we had to assume that the mechanism of energy transfer was such that the energy of the elementary entity could take on only the values 0, $\hbar \omega$, $2 \hbar \omega$, etc.

So Einstein takes the quantum part from Planck's theory of radiation. His new step is to apply it to the oscillating atoms of a solid as well. The oscillator itself stays the same as in the classical case: same Hamiltonian, same frequency $\omega$. Only its energy is now restricted to the discrete values $0, \hbar \omega, 2 \hbar \omega, \dots$, i.e. levels spaced by $\hbar \omega$ with the lowest one at zero. The zero-point energy $\hbar \omega / 2$ was not known yet in 1907 (more on that below). Here, we instead use the energy levels that quantum mechanics predicts for the harmonic oscillator:

$$
  \epsilon_n = \hbar \omega \left(\frac{1}{2} + n\right),
  \quad n = 0, 1, 2, \dots
$$


## Einstein model in the canonical ensemble

### Partition function

In the canonical ensemble, the partition function of one oscillator is then given by:

$$
\begin{align*}
  z &= \sum_{n = 0}^\infty e^{-\beta \epsilon_n}
    = \sum_{n = 0}^\infty e^{-\beta \hbar \omega / 2 - n \beta \hbar \omega} \\
    &= e^{-\beta \hbar \omega / 2} \sum_{n = 0}^\infty \left(e^{-\beta \hbar \omega}\right)^n \\
    &\explain{\text{geometric series: } \sum_{n = 0}^\infty q^n = \frac{1}{1 - q} \text{ for } |q| < 1} \\
    &= \frac{e^{-\beta \hbar \omega / 2}}{1 - e^{-\beta \hbar \omega}}
\end{align*}
$$

### Mean energy

Again, the whole system consists of $N$ independent, distinguishable oscillators, so the partition function is $Z = z^N$. The mean energy of one oscillator follows from its partition function $z = \sum_n e^{-\beta \epsilon_n}$ in the ensemble average:
$$
\begin{align*}
  \langle \epsilon \rangle = \frac{\sum_n \epsilon_n e^{-\beta \epsilon_n}}{z} = -\frac{\partial_\beta z}{z} = -\partial_\beta \ln z
\end{align*}
$$

The mean energy of the whole system is then $E = N \langle \epsilon \rangle = -N \partial_\beta \ln z = -\partial_\beta \ln Z$:

$$
\begin{align*}
  E &= -N \partial_\beta \ln z 
    = -N \partial_\beta \ln\left(\frac{e^{-\beta \hbar \omega / 2}}{1 - e^{-\beta \hbar \omega}}\right) \\
    &\explain{\ln(a / b) = \ln a - \ln b} \\
    &= N \partial_\beta \left[\frac{\beta \hbar \omega}{2} + \ln\left(1 - e^{-\beta \hbar \omega}\right)\right] \\
    &= N \hbar \omega \left[\frac{1}{2} + \frac{e^{-\beta \hbar \omega}}{1 - e^{-\beta \hbar \omega}}\right] \\
    &\explain{\text{multiply by } 1 = e^{\beta \hbar \omega} / e^{\beta \hbar \omega}} \\
    &= N \hbar \omega \left[\frac{1}{2} + \frac{1}{e^{\beta \hbar \omega} - 1}\right]
\end{align*}
$$

So the mean energy is

$$
\begin{align*}
  \boxed{E = N \hbar \omega \left(\frac{1}{2} + \bar{n}\right) \quad \text{with} \quad \bar{n} \coloneqq \frac{1}{e^{\beta \hbar \omega} - 1}}
\end{align*}
$$ <eq:energy>

The first term $N \hbar \omega / 2$ is the zero-point energy, which does not depend on temperature $T$. The second term counts the excited quanta: $\bar{n}$ is their mean number per oscillator. It depends on temperature via $\beta \coloneqq 1 / (k_B T)$.

### Comparison with Einstein's original result

Compare this with Einstein's equation <span class="no-ligatures">(7)</span> in his [paper](https://zenodo.org/records/1424081) from 1907:

<figure class="image clickable">
  <img src="{{'/blog/2026/einstein-canonical/einstein-equation-7.png' | relative_url }}"
       alt="Excerpt from Einstein's 1907 paper: 'Setzt man noch ε = (R/N) β ν (gemäß der Quantenhypothese), so erhält man hieraus: (7) Ē = (R/N) β ν / (e^(βν/T) − 1)'" />
</figure>

> Translated: If we further set $\varepsilon = (R/N)\,\beta \nu$ (according to the quantum hypothesis), we obtain from this: [equation <span class="no-ligatures">(7)</span>]

Well, it's maybe not directly obvious that this is the same result. Here is a translation of Einstein's symbols into our modern notation:

- $R$ is the ideal gas constant and $N$ is the number of molecules in one mole (Avogadro's number, today $N_A$). Their ratio is the Boltzmann constant: $R / N = k_B$.
- Einstein's $\beta$ is **not** our inverse temperature $1/(k_B T)$. Einstein uses the constant $\beta = h / k_B$ from Planck's radiation law. With it, Planck's constant is written as $h = (R/N)\,\beta$.
- $\nu$ is the ordinary frequency of the oscillator: $h \nu = \hbar \omega$.
- $\varepsilon$ is the energy quantum: $\varepsilon = (R/N)\,\beta \nu = k_B \cdot \frac{h}{k_B} \cdot \nu = h \nu = \hbar \omega$ (spacing between our energy levels $\epsilon_n$).
- In the exponent, $\frac{\beta \nu}{T} = \frac{h \nu}{k_B T} = \frac{\hbar \omega}{k_B T}$, which is $\beta \hbar \omega$ in our notation.
- $\bar{E}$ is the mean energy of a *single* oscillator, not of the whole system: $\bar{E} = E / N = \langle \epsilon \rangle$.

So Einstein's equation is indeed equivalent to our result @eq:energy for the mean energy per oscillator, up to the zero-point energy:

$$
\begin{align*}
  \bar{E} = \frac{\hbar \omega}{e^{\beta \hbar \omega} - 1} = \hbar \omega \, \bar{n}
\end{align*}
$$

This zero-point energy was simply not known in 1907, when Einstein used Planck's energy levels $n h \nu$, which start at zero. The idea of an energy $h \nu / 2$ at absolute zero first appeared in Planck's "second quantum theory" of 1911/12. In 1913, Einstein explored it together with Otto Stern in a [paper](https://zenodo.org/records/1424262). The well-known levels $(n+ \tfrac{1}{2})$ only became established in 1925 with the new quantum mechanics by Heisenberg. Luckily, the zero-point energy is just a constant shift of the energy levels, so it does not affect the specific heat $C = \pdv{E}{T}$, and Einstein's 1907 results remain valid.


## Energy $E$ for low and high $T$

Let us now consider the limit of the energy of the system @eq:energy for low and high temperatures. For **low temperatures** $T \to 0$, we  have $\beta \hbar \omega = \frac{\hbar \omega}{k_B T} \to \infty$, so this is the easier limit as $1/(e^{\beta \hbar \omega} - 1) \to 0$. Then what is left from @eq:energy is the zero-point energy and each oscillator is in its ground state:

$$
T \to 0 \quad \implies \quad E \to \frac{N \hbar \omega}{2}
$$

Next onto the **high temperature** limit $T \to \infty$, where we need to do a bit more work since $\beta \hbar \omega = \frac{\hbar \omega}{k_B T} \to 0$ and thus $1/(e^{\beta \hbar \omega} - 1) \to \infty$ as the exponential approaches $1$. So energy diverges, but we want to know in which way. Let us denote $x \coloneqq \beta \hbar \omega$. We have seen that $x \to 0$ as $T \to \infty$, so we can Taylor-expand $e^x$ around $x\approx 0$:

$$
\frac{1}{e^x - 1} = \frac{1}{x + \frac{x^2}{2} + \mathcal{O}(x^3)}
$$

This doesn't seem to help a lot since we still have a $1/x$ divergence. But we can factor out $x$ in the denominator:

$$
\frac{1}{e^x - 1}
= \frac{1}{x} \frac{1}{\left(1 + \frac{x}{2} + \mathcal{O}(x^2)\right)}
$$

Which at first glance doesn't help. But notice how $x \approx 0$ so $x/2$ and higher-order terms are small in comparison to the $1$ in the demoninator. Let us show a quick fact on the side: $(1+\delta)^k \approx 1 + k \delta$ for $|\delta| \ll 1$ and $k \in \mathbb{R}$. We can see this by Taylor-expanding $(1+\delta)^k$ around $\delta \approx 0$:

$$
\begin{align*}
f(\delta) \coloneqq (1+\delta)^{\hl{k}}
&= f(0) + f'(0) \delta + \frac{f''(0)}{2} \delta^2 + \mathcal{O}(\delta^3)\\
&= 1 + k (1+0)^{k-1} \delta + \frac{k(k-1)}{2} (1+0)^{k-2} \delta^2 + \mathcal{O}(\delta^3) \\
&= 1 + k \delta + \frac{k(k-1)}{2} \delta^2 + \mathcal{O}(\delta^3)\\
&= 1 + \hl{k} \delta + \mathcal{O}(\delta^2)
\end{align*}
$$

With this up our sleeves, we can write:

$$
\frac{1}{1 + \frac{x}{2} + \mathcal{O}(x^2)}
= \Bigl(1 + \underbrace{\frac{x}{2} + \mathcal{O}(x^2)}_{\text{like } \delta}\Bigr)^{\hl{-1}}
= 1 \mathbin{\hl{-}} \frac{x}{2} + \mathcal{O}(x^2)
$$

Thus, we have shown that for $x \to 0$:

$$
\frac{1}{e^x - 1} = \frac{1}{x} \left(1 - \frac{x}{2} + \mathcal{O}(x^2)\right)
= \frac{1}{x} - \frac{1}{2} + \mathcal{O}(x)
$$

Let's see the whole derivation of this again in one place:

$$
\begin{align*}
  \frac{1}{e^x - 1} &= \frac{1}{x + \frac{x^2}{2} + \mathcal{O}(x^3)}
    = \frac{1}{x} \frac{1}{\left(1 + \frac{x}{2} + \mathcal{O}(x^2)\right)} \\
    &\explain{(1 + \delta)^k = 1 + k \delta + \mathcal{O}(\delta^2)
     \text{ with } k = -1} \\
    &= \frac{1}{x} \left(1 - \frac{x}{2} + \mathcal{O}(x^2)\right)\\
    &= \frac{1}{x} - \frac{1}{2} + \mathcal{O}(x)
\end{align*}
$$

For the mean energy, we then have:

$$
\begin{align*}
  E &\overset{@eq:energy}{=} N \hbar \omega
      \left(\frac{1}{2} + \frac{1}{e^{\beta \hbar \omega} - 1}\right) \\
    &= N \hbar \omega
      \left(\cancel{\frac{1}{2}} + \frac{1}{x} - \cancel{\frac{1}{2}} + \mathcal{O}(x)\right) \\
    &= N \hbar \omega
      \left(\frac{1}{x} + \mathcal{O}(x)\right) \\
    &\explain{x \coloneqq \beta \hbar \omega = \frac{\hbar \omega}{k_B T}} \\
    &= N k_B T + N \hbar \omega \,
    \mathcal{O}\left(\frac{\hbar \omega}{k_B T}\right)
\end{align*}
$$

So in the Einstein model, $E \approx N k_B T$ for high temperatures. Luckily, this recovers the classical limit from @eq:energy-classic. It's funny to see how the zero-point term $1/2$ cancels nicely with the factor $1/2$ we got from the Taylor-expansion of $e^x$.

<figure class="ec-plot" data-plot="energy" aria-label="Plot of the mean energy E over N hbar omega against k_B T over hbar omega. The Einstein curve starts at the zero-point energy 1/2 at low temperatures and approaches the classical line E = N k_B T at high temperatures."></figure>


## Specific heat

Last, but not least, we can compute the specific heat $C = \pdv{E}{T}$ from the mean energy @eq:energy:

$$
\begin{align*}
C = \pdv{E}{T}
  &= \partial_T
    \left(N \hbar \omega \left(\frac{1}{2} + \frac{1}{e^{\beta \hbar \omega} - 1}\right)\right)\\
  &= N \hbar \omega \, \partial_\beta
    \left(\frac{1}{e^{\beta \hbar \omega} - 1}\right) \, \pdv{\beta}{T} \\
  &= -\frac{N \hbar \omega}{k_B T^2} \, \partial_\beta
    \left(\frac{1}{e^{\beta \hbar \omega} - 1}\right) \\
  &= -\frac{N \hbar \omega}{k_B T^2} \, \left(-\frac{e^{\beta \hbar \omega}}{(e^{\beta \hbar \omega} - 1)^2} \, \hbar \omega\right) \\
  &= \frac{N (\hbar \omega)^2}{k_B T^2} \, \frac{e^{\beta \hbar \omega}}{(e^{\beta \hbar \omega} - 1)^2}\\
  &= N k_B \left(\frac{\hbar \omega}{k_B T}\right)^2 \, \frac{e^{\beta \hbar \omega}}{(e^{\beta \hbar \omega} - 1)^2}\\
  &\explain{\theta \coloneqq \frac{\hbar \omega}{k_B}} \\
  &= N k_B \left(\frac{\theta}{T}\right)^2 \,\frac{e^{\theta / T}}{(e^{\theta / T} - 1)^2}
\end{align*}
$$

Cf. Einstein's equation <span class="no-ligatures">(8)</span> in his [paper](https://zenodo.org/records/1424081). The quantity $\theta \coloneqq \hbar \omega / k_B$ is called the Einstein temperature (not introduced in his own paper). It is of dimension temperature, so $\theta / T$ is dimensionless. The specific heat $C$ is then a function of the dimensionless ratio $\theta / T$.

For the temperature limits, let's just work with the previous results for the mean energy $E$ (expanded until first order in $T$):

$$
\begin{aligned}
T \to 0
&\quad \implies \quad E \to \frac{N \hbar \omega}{2}
&&\quad \implies \quad C = \pdv{E}{T} \to 0\\[0.8em]
%
T \to \infty
&\quad \implies \quad E \to N k_B T
&&\quad \implies \quad C = \pdv{E}{T} \to N k_B
\end{aligned}
$$

<figure class="ec-plot" data-plot="heat" aria-label="Plot of the specific heat C over N k_B against T over theta. The Einstein curve is zero at T = 0, rises steeply around T of about theta / 4 and approaches the classical value C = N k_B at high temperatures."></figure>


## Outlook

We have seen how Einstein's model of a solid as a collection of independent harmonic oscillators and the quantization of their energy states leads to a temperature-dependent specific heat that agrees with the Dulong–Petit law at high temperatures and vanishes at low temperatures. This was a significant step in understanding the thermal properties of solids.

However, the Einstein model predicts an exponential decay of the specific heat at low temperatures, which does not match experimental observations. In reality, the specific heat of solids follows a $T^3$ law at low temperatures. Einstein's model is wrong in its assumption of independent oscillators with a single frequency. In a real solid, the atoms are coupled to their neighbors, so they don't vibrate independently. Instead, they move collectively as waves through the crystal, and these waves have a whole range of frequencies.

This shortcoming was later resolved by Peter Debye in 1912, who introduced the Debye model, which considers a continuous spectrum of vibrational modes (phonons) and correctly predicts the $T^3$ law at low temperatures. But that's for another blog post ;)