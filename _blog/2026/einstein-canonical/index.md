---
layout: page
draft: true
permalink: /blog/drafts/013be4326b
title: "Einstein solid: Harmonic oscillator in the canonical ensemble"
title_on_page: "Einstein solid:<br> Harmonic oscillators in the canonical ensemble"
katex:
  enabled: true
  macros:
    \dv: '\frac{\mathrm{d}#1}{\mathrm{d}#2}'
    \pdv: '\frac{\partial #1}{\partial #2}'
---

In 1907, Albert Einstein published his paper ["Die Plancksche Theorie der Strahlung und die Theorie der spezifischen Wärme"](https://myweb.rz.uni-augsburg.de/~eckern/adp/history/einstein-papers/1907_22_180-190.pdf), where he introduced a model for the vibrational modes in a crystal:

> Die einfachste Vorstellung, die man sich über die Wärmebewegung in festen Körpern bilden kann, ist die, daß die einzelnen in denselben enthaltenen Atome Sinusschwingungen um Gleichgewichtslagen ausführen. (p. 184)

> Translated: The simplest way to conceptualize thermal motion in solids is to imagine that the individual atoms within them oscillate sinusoidally around their equilibrium positions. (p. 184)

Furthermore:

> Wenn wir die Träger der Wärme in festen Körpern als periodisch schwingende Gebilde ansehen [...], dürfen wir nach der Planckschen Theorie der Strahlung nicht erwarten, daß die spezifische Wärme stets den Wert $5,94\,N_A$ besitze. (p. 185, $n$ changed to the modern $N_A$)

> Translated: If we regard the carriers of heat in solids as periodically oscillating entities [...], then, according to Planck’s theory of radiation, we cannot expect the specific heat to always have the value $5.94\,N_A$. (p. 185, $n$ changed to the modern $N_A$)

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
  E = -\partial_\beta \ln Z = - \partial_\beta \ln (z_\text{classic})^N
  = - N \partial_\beta \ln z_\text{classic}
  = N \partial_\beta \ln(\beta \hbar \omega)
  = \frac{N}{\beta}
  = N k_B T
\end{align*}
$$

So $ E = N k_B T$ for $N$ oscillators, just as expected from the equipartition theorem since we have $2 \cdot k_B T / 2 = k_B T$ per oscillator for the two quadratic terms in the Hamiltonian. With $ N = 3 N_A$, we get $E = 3 N_A k_B T$ for one mole, and thus

$$
\begin{align*}
  C = \pdv{E}{T} = 3 N_A k_B = \text{const.}
\end{align*}
$$

which is the Dulong–Petit law. In this classical model, the specific heat is independent of temperature and does not drop at low temperatures.


## Einstein combines the harmonic oscillator with quantization

Instead, what is missing is the quantization of the energy states. Earlier in 1900, Planck had derived his radiation law for black bodies by assuming that the oscillators in the walls of the cavity can only take on energies that are integer multiples of $h \nu = \hbar \omega$. Einstein used this to state:

> Aus dem Vorhergehenden geht klar hervor, in welchem Sinne die molekular-kinetische Theorie der Wärme modifiziert werden muß, um mit dem Verteilungsgesetz der schwarzen Strahlung in Einklang gebracht zu werden. Während man sich nämlich bisher die molekularen Bewegungen genau denselben Gesetzmäßigkeiten unterworfen dachte, welche für die Bewegungen der Körper unserer Sinnenwelt gelten [...], sind wir nun genötigt für schwingungsfähige Ionen bestimmter Frequenz, die einen Energieaustausch zwischen Materie und Strahlung vermitteln können, die Annahme zu machen, daß die Mannigfaltigkeit der Zustände, welche sie anzunehmen vermögen, eine geringere sei als bei den Körpern unserer Erfahrung. Wir mußten ja annehmen, daß der Mechanismus der Energieübertragung ein solcher sei, daß die Energie des Elementargebildes ausschließlich die Werte 0, $\hbar \omega$, $2 \hbar \omega$ etc. annehmen könne. (p. 183)

> Translated: It is clear from the foregoing in what sense the molecular-kinetic theory of heat must be modified in order to be made consinstent with the distribution law of blackbody radiation. For while it was previously thought that molecular motions were subject to exactly the same laws that govern the motions of bodies in our sensory world [...], we are now obliged, in the case of oscillating ions of a certain frequency that can mediate an energy exchange between matter and radiation, to assume that the number of states they are capable of assuming is smaller than that of the bodies we experience. After all, we had to assume that the mechanism of energy transfer was such that the energy of the elementary entity could take on only the values 0, $\hbar \omega$, $2 \hbar \omega$, etc. (p. 183)

So Einstein makes use of the quantization of energy levels for the harmonic oscillator, which are given by $\epsilon_{n+1} - \epsilon_n = \hbar \omega$. At that time, he didn't yet know about the zero-point energy $\hbar \omega / 2$, so he assumed that the ground state has zero energy. Here, we will instead proceed with the energy levels that quantum mechanics predicts:

$$
  \epsilon_n = \hbar \omega \left(\frac{1}{2} + n\right),
  \quad n = 0, 1, 2, \dots
$$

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
  E = N \hbar \omega \left(\frac{1}{2} + \bar{n}\right) \quad \text{with} \quad \bar{n} \coloneqq \frac{1}{e^{\beta \hbar \omega} - 1}
\end{align*}
$$ <eq:energy>

The first term $N \hbar \omega / 2$ is the zero-point energy, which does not depend on temperature $T$. The second term counts the excited quanta: $\bar{n}$ is their mean number per oscillator. It depends on temperature via $\beta \coloneqq 1 / (k_B T)$.
