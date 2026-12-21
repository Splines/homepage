---
layout: page
draft: true
permalink: /blog/drafts/8ab6f615d8b3
title: "How Einstein quantized the solid"
title_on_page: "How Einstein<br>quantized the solid"
katex:
  enabled: true
  macros:
    \dv: '\frac{\mathrm{d}#1}{\mathrm{d}#2}'
    \pdv: '\frac{\partial #1}{\partial #2}'
    \hl: '\textcolor{2f6b8a}{#1}'
custom_css: /blog/2026/einstein-solid/einstein-solid.css
vite_entrypoint: main.ts
table_of_contents: true
preview_image: preview.png
preview_image_alt: >
  The heat capacity C of the Einstein solid plotted against the temperature T: it stays near zero at low temperatures, rises steeply and levels off at the classical Dulong–Petit value.
description: >
  Classically, a solid's heat capacity is constant. Following Einstein's 1906 paper, we quantize the vibrating atoms and see why it drops at low temperatures.
excerpt: >
  Classically, the heat capacity of a solid is constant. But not in experiments! We follow Einstein's 1906 paper, quantize the energy of vibrating atoms and derive the mean energy and heat capacity of the Einstein solid to see how it drops at low temperatures.
ai_usage: |
  My AI usage is nuanced. For blog posts about personal opinions, I don't use any AI for writing. This one here is a fact-based science article, where I used a bit more AI:

  - **Idea:** As is often the case, the idea for this post came from conversations with my fellow students.
  - **Research:** I heavily used LLMs in conjunction with my lecture notes to better understand the topic, ask tons of questions about it and find relevant literature. And I fell into a few rabbit holes along the way^^
  - **Text:** I used DeepL to translate quotes from Einstein's paper to English and LLMs to proofread and to suggest some rewordings, which I then adapted. I wrote most of this post's text myself. I struggled a bit with the part where quantization enters through the density of states g(E): LLMs helped me more there and also with the bullet points where we map Einstein's notation to the modern notation. Apart from that, I used LLMs as a tool for technical tasks, like reducing the image sizes of screenshots or porting my pre-written Typst document to equivalent KaTeX code.
  - **Plots & code:** Plots and code were entirely written by LLMs in TypeScript and Python, based on my ideas of what these plots should show. I then refined them via more instructions à la "Add more padding above the y-label such that it doesn't touch the top edge of its surrounding container" (well yes, I could have just changed the constant myself in the code; what has programming come to 😅)
---

In November 1906, Albert Einstein submitted the paper ["Die Plancksche Theorie der Strahlung und die Theorie der spezifischen Wärme"](https://zenodo.org/records/1424081) (and later his [corrections](https://zenodo.org/records/1424089)), where he introduced a quantum model (later called the "Einstein solid") for the vibrational modes in a crystal. It builds on a simple classical picture (p.&nbsp;184):

> [!de] Die einfachste Vorstellung, die man sich über die Wärmebewegung in festen Körpern bilden kann, ist die, daß die einzelnen in denselben enthaltenen Atome Sinusschwingungen um Gleichgewichtslagen ausführen.
>
> [!en] The simplest way to conceptualize thermal motion in solids is to imagine that the individual atoms within them oscillate sinusoidally around their equilibrium positions.

Furthermore (pp.&nbsp;185–186, $n$ is the number of atoms per molecule):

> [!de] Wenn wir die Träger der Wärme in festen Körpern als periodisch schwingende Gebilde ansehen [...], dürfen wir nach der Planckschen Theorie der Strahlung nicht erwarten, daß die spezifische Wärme stets den Wert $5,94\,n$ besitze.
>
> [!en] If we regard the carriers of heat in solids as periodically oscillating entities [...], then, according to Planck’s theory of radiation, we cannot expect the specific heat to always have the value $5.94\,n$.

Einstein's "specific heat" here is per mole, i.e. what we nowadays call the molar heat capacity. Each of the $n$ atoms in a molecule contributes the same amount, hence the factor $n$. In this post, we consider solid elements like carbon (in the form of diamond), for which we count single atoms instead of molecules, so $n = 1$. Furthermore, we denote by $C$ the heat capacity of the whole system (all oscillators together). It is the same as the molar heat capacity $C_m$ since we always look at one mole of atoms[^molar].

The quote is to be understood as a critique of the Dulong–Petit law, which states that the molar heat capacity of a solid is $C = 3 N_A k_B = 3R \approx 5.96\,\mathrm{cal} / (\mathrm{mol} \cdot \mathrm{K}) = \text{const.}$ (Einstein's $5.94$ reflects the less precise constants of his time). But in experiments, the heat capacity of solids was observed to decrease at low temperatures (for stiff solids like diamond, this already happens at room temperature), in violation of the Dulong–Petit law. **With Einstein's model, we find a temperature dependence of the heat capacity and recover the Dulong–Petit law in the high-temperature limit**.

Yet the Einstein solid still doesn't give the correct low-temperature behavior, which was later explained by Debye's model in 1912. But here, we focus on Einstein's original 1906 paper. Einstein himself wrote (p.&nbsp;188):

> [!de] Die beiden oben genannten Schwierigkeiten werden durch die neue Auffassung [sein neues Modell] beseitigt, und ich halte es für wahrscheinlich, daß letztere sich im Prinzip bewähren wird. Daran, daß sie den Tatsachen exakt entspreche, ist natürlich nicht zu denken.
>
> [!en] The two difficulties mentioned above are overcome by the new approach [his new model], and I consider it likely that the latter will prove itself in principle. Of course, it is unreasonable to expect that it will correspond exactly to the facts.


## Dulong–Petit law from the classical harmonic oscillator

In Einstein's model, each atom in the crystal vibrates with one fixed frequency $\omega$ around its equilibrium position in all three spatial dimensions. That is, we consider one mole of the solid as a collection of $N = 3 N_A$ independent harmonic oscillators, each vibrating with the same frequency $\omega$ (one harmonic oscillator for each spatial dimension per atom). This is a strong simplification: in a real crystal, neighboring atoms are coupled and vibrate with many different frequencies (see the outlook).

These model assumptions alone would still result in the Dulong–Petit law. Classically, the Hamiltonian for the 1D oscillator is given by

$$
\begin{align*}
  \mathcal{H} = \frac{p^2}{2m} + \frac{1}{2} m \omega^2 x^2
\end{align*}
$$ <eq:hamiltonian>

i.e. the sum of kinetic and potential energy. The Hamiltonian has two quadratic terms, one in $p$ and one in $x$. According to the equipartition theorem, each quadratic term carries a mean energy of $k_B T / 2$, so each oscillator has a mean energy of $2 \cdot k_B T / 2 = k_B T$. For $N$ oscillators, we would therefore expect $E = N k_B T$, independent of the frequency $\omega$ and the mass $m$.

To confirm this formally, we compute the classical partition function of one oscillator:

$$
\begin{align*}
  z_\text{classic}
  &= \frac{1}{h} \int_{-\infty}^\infty \int_{-\infty}^\infty e^{-\beta \mathcal{H}(x, p)} \,\mathrm{d}x \,\mathrm{d}p
  = \frac{1}{h} \sqrt{\frac{2 \pi m}{\beta}} \sqrt{\frac{2 \pi}{\beta m \omega^2}}
  = \frac{2 \pi}{h \beta \omega}
  = \frac{1}{\beta \hbar \omega}
\end{align*}
$$ <eq:z-classic>

with $\beta \coloneqq 1 / (k_B T)$. The oscillators sit at fixed lattice sites (distinguishable) and are independent, so the partition function of the whole system is $Z = (z_\text{classic})^N$. For the mean energy, we then get

$$
\begin{align*}
  E &= -\partial_\beta \ln Z = - \partial_\beta \ln (z_\text{classic})^N
  = - N \partial_\beta \ln z_\text{classic}\\
  &= N \partial_\beta \ln(\beta \hbar \omega)
  = \frac{N}{\beta}
  = N k_B T
\end{align*}
$$ <eq:energy-classic>

This is exactly the equipartition result. For one mole of atoms, i.e. $N = 3 N_A$, we have $E = 3 N_A k_B T$, and thus for the (molar) heat capacity of the whole system

$$
\begin{align*}
  C = \pdv{E}{T} = 3 N_A k_B = \text{const.}
\end{align*}
$$

which is the Dulong–Petit law. Boltzmann already explained the law using oscillating atoms in [1871](https://archive.org/details/sbaww_63_2_0712-0732) (pp.&nbsp;731–732), i.e. 35 years before Einstein's paper. But in this classical model, the heat capacity is independent of temperature and does not drop at low temperatures.


## Einstein model: harmonic oscillator + quantization

So far, in the classical picture, we have assumed that an oscillator can take on any energy $E \ge 0$. This gave us a mean energy of $k_B T$ per oscillator in @eq:energy-classic. Before Einstein turns to solids in his paper from November 1906, he shows that this result leads to problems in a different system: black-body radiation, i.e. the thermal radiation inside a hot cavity (p.&nbsp;182).

In Planck's model, this radiation is emitted and absorbed by charged oscillators. Their mean energy determines how intense the radiation is at each frequency $\nu$. With the classical mean energy $k_B T$, the intensity would grow with $\nu^2$ (Rayleigh–Jeans law), whereas in experiments, it drops again at high frequencies. Planck's radiation law from 1900 correctly describes this.

To derive this law, Planck looked at the *total* energy of many oscillators. He divided it into discrete portions of size $h \nu = \hbar \omega$ and counted in how many ways these portions can be distributed among the oscillators ([his paper](https://de.wikisource.org/wiki/Ueber_das_Gesetz_der_Energieverteilung_im_Normalspectrum), pp.&nbsp;556–561). But he didn't work out what this means for a _single_ oscillator. Einstein did so in [March 1906](https://zenodo.org/records/1424065) (p.&nbsp;202): he realized that Planck's theory implicitly assumes that the energy of each oscillator can only be an integer multiple of $\hbar \omega$. In his paper from [November 1906](https://zenodo.org/records/1424081), he puts this assumption into the calculation of the mean energy and gets Planck's radiation law from it. Directly after this derivation, he summarizes (pp.&nbsp;183–184, $(R/N) \beta_E \nu$ changed to modern notation $\hbar \omega$):

> [!de] Aus dem Vorhergehenden geht klar hervor, in welchem Sinne die molekular-kinetische Theorie der Wärme modifiziert werden muß, um mit dem Verteilungsgesetz der schwarzen Strahlung in Einklang gebracht zu werden. Während man sich nämlich bisher die molekularen Bewegungen genau denselben Gesetzmäßigkeiten unterworfen dachte, welche für die Bewegungen der Körper unserer Sinnenwelt gelten [...], sind wir nun genötigt, für schwingungsfähige Ionen bestimmter Frequenz, die einen Energieaustausch zwischen Materie und Strahlung vermitteln können, die Annahme zu machen, daß die Mannigfaltigkeit der Zustände, welche sie anzunehmen vermögen, eine geringere sei als bei den Körpern unserer Erfahrung. Wir mußten ja annehmen, daß der Mechanismus der Energieübertragung ein solcher sei, daß die Energie des Elementargebildes ausschließlich die Werte 0, $\hbar \omega$, $2 \hbar \omega$ etc. annehmen könne.
>
> [!en] It is clear from the foregoing in what sense the molecular-kinetic theory of heat must be modified in order to be made consistent with the distribution law of black-body radiation. For while it was previously thought that molecular motions were subject to exactly the same laws that govern the motions of bodies in our sensory world [...], we are now obliged, in the case of oscillating ions of a certain frequency that can mediate an energy exchange between matter and radiation, to assume that the number of states they are capable of assuming is smaller than that of the bodies we experience. After all, we had to assume that the mechanism of energy transfer was such that the energy of the elementary entity could take on only the values 0, $\hbar \omega$, $2 \hbar \omega$, etc.

Up to this point, Einstein only talks about oscillators that exchange energy with radiation. The atoms in a solid had already been described as oscillators before, but only classically (see Boltzmann above). Einstein's new step is to also quantize the energy of these oscillating atoms. He writes (p.&nbsp;184):

> [!de] Ich glaube nun, daß wir uns mit diesem Resultat nicht zufrieden geben dürfen. Es drängt sich nämlich die Frage auf: Wenn sich die in der Theorie des Energieaustausches zwischen Strahlung und Materie anzunehmenden Elementargebilde nicht im Sinne der gegenwärtigen molekular-kinetischen Theorie auffassen lassen, müssen wir dann nicht auch die Theorie modifizieren für die anderen periodisch schwingenden Gebilde, welche die molekulare Theorie der Wärme heranzieht?
>
> [!en] I now believe that we must not be satisfied with this result. For the question naturally arises: If the elementary entities assumed in the theory of energy exchange between radiation and matter cannot be understood in terms of the current molecular-kinetic theory, must we not also modify the theory for the other periodically oscillating entities that the molecular theory of heat draws upon?

So we take our oscillators from the previous section and quantize them. Each oscillator still has the same Hamiltonian and the same frequency $\omega$ as in the classical case, but its energy is now restricted to the discrete values $0, \hbar \omega, 2 \hbar \omega, \dots$, i.e. levels spaced by $\hbar \omega$ with the lowest one at zero. The zero-point energy $\hbar \omega / 2$ was not known yet in 1906 (more on that below). Here, we instead use the energy levels that quantum mechanics predicts for the harmonic oscillator:

$$
  \epsilon_n = \hbar \omega \left(\frac{1}{2} + n\right),
  \quad n = 0, 1, 2, \dots
$$

---

Now how would we compute the partition function @eq:z-classic with these discrete energy levels? The integrals run over positions and momenta, but we want to restrict the energy. So let's first rewrite the integrals such that we count states by their energy instead. To do so, let's divide phase space $(x,p)$ into thin energy rings $E \le \mathcal{H}(x, p) \le E + \mathrm{d}E$ between two neighboring ellipses. See also my recent [blog post](/blog/2026/fluid-liouville#connection-to-phase-space), where I explain phase space in more detail.

By $\Omega(E)$, we denote the phase-space volume with $\mathcal{H}(x, p) \le E$, i.e. the area of the ellipse in phase space that is bounded by the energy $E$. Then, the area of the ring between two neighboring ellipses is given by:

$$
\Omega(E + \mathrm{d}E) - \Omega(E)
\approx \frac{\mathrm{d}\Omega}{\mathrm{d}E} \,\mathrm{d}E
$$

Since $\mathrm{d}E$ is small, the Boltzmann factor $e^{-\beta \mathcal{H}(x, p)}$ is approximately constant on the ring and can be replaced by its value at the lower edge $E$, namely $e^{-\beta E}$. So the ring contributes its area times $e^{-\beta E}$ to the integral, and adding up all rings gives the integral over energy:

$$
\begin{align*}
  z_\text{classic} &= \frac{1}{h} \int_{-\infty}^\infty \int_{-\infty}^\infty e^{-\beta \mathcal{H}(x, p)} \,\mathrm{d}x \,\mathrm{d}p\\
  &= \frac{1}{h} \int_0^\infty e^{-\beta E} \, \frac{\mathrm{d}\Omega(E)}{\mathrm{d}E} \,\mathrm{d}E\\
  &= \int_0^\infty g(E) \, e^{-\beta E} \,\mathrm{d}E
\end{align*}
$$

In the last step, we introduced the density of states $g(E) \coloneqq \frac{1}{h} \frac{\mathrm{d}\Omega(E)}{\mathrm{d}E}$, i.e. the number of states per unit energy. Since every state occupies an area of $h$ in phase space[^semiclassical], $g(E) \,\mathrm{d}E = \frac{1}{h} \frac{\mathrm{d}\Omega}{\mathrm{d}E} \,\mathrm{d}E$ counts the states in the ring between $E$ and $E + \mathrm{d}E$. The unit of $g(E)$ is $1/\text{energy}$. Note that $g(E)$ is the density of states of a single oscillator, not of the whole crystal (the latter follows from $Z = z^N$).

To plug in some concrete numbers, let's compute $\Omega(E)$ for the harmonic oscillator, an ellipse with semi-axes $\sqrt{2 m E}$ (in $p$) and $\sqrt{2 E / (m \omega^2)}$ (in $x$), see our Hamiltonian @eq:hamiltonian:

$$
\Omega(E) = \pi \sqrt{2 m E} \sqrt{\frac{2 E}{m \omega^2}} = \frac{2 \pi E}{\omega}
$$

Plugging this into the density of states gives

$$
\begin{align*}
  g_\text{classic}(E) &= \frac{1}{h} \frac{2 \pi}{\omega}
  = \frac{1}{\hbar \omega} = \text{const.} \\
  z_\text{classic} &= \int_0^\infty g_\text{classic}(E) \, e^{-\beta E} \,\mathrm{d}E
  = \int_0^\infty \frac{1}{\hbar \omega} \, e^{-\beta E} \,\mathrm{d}E
  = \frac{1}{\beta \hbar \omega}
\end{align*}
$$

Yay, we reproduced the classical partition function @eq:z-classic 🎉. Note that the classical density of states $g_\text{classic}(E)$ is constant, so **every energy interval of width $\hbar \omega$ carries a total weight of exactly one state**, spread out evenly over the interval:

$$
\begin{align*}
  \int_{n \hbar \omega}^{(n + 1) \hbar \omega} \frac{1}{\hbar \omega} \,\mathrm{d}E = (n+1) - n = 1,
  \quad n = 0, 1, 2, \dots
\end{align*}
$$ <eq:one-state-per-level>

---

I think this is a good point to jump over to Einstein's original paper. For the probability that an oscillator has an energy between $E$ and $E + \mathrm{d}E$, he writes $\mathrm{d}W = C e^{-E / k_B T} \omega(E) \,\mathrm{d}E$ (equation <span class="no-ligatures">(3)</span> on p.&nbsp;181, with $k_B$ instead of his $R/N$). Note that $C$ is not the heat capacity here, but some function of $T$. Furthermore, his $\omega(E)$ is not a frequency, but the density of states up to a constant factor. With $\omega = \text{const.}$, he recovers the classical $\bar{E} = k_B T$. Finally, he puts the quantum hypothesis into a redefinition of the density of states $\omega(E)$ (p.&nbsp;182):

> [!de] Hingegen halten wir an den Formeln [...] der allgemeinen molekularen Theorie der Wärme fest. Statt daß wir indessen gemäß der molekular-kinetischen Theorie $\omega = \text{konst.}$ setzen, setzen wir $\omega = 0$ für alle Werte von $E$, welche den Werten $0, \varepsilon, 2\varepsilon, 3\varepsilon$ etc. nicht außerordentlich nahe liegen.
>
> [!en] However, we hold on to the formulas [...] of the general molecular theory of heat. But instead of setting $\omega = \text{const.}$ as in the molecular-kinetic theory, we set $\omega = 0$ for all values of $E$ that are not extremely close to the values $0, \varepsilon, 2\varepsilon, 3\varepsilon$ etc.

So $\omega$ has a narrow spike at each allowed energy, and all spikes have the same weight (p.&nbsp;183). Einstein sets $\omega$ to be nonzero only between $n \varepsilon$ and $n \varepsilon + \alpha$, where $\alpha$ is infinitely small compared to $\varepsilon$. So each interval of width $\hbar \omega$ still contains one state, but instead of the state being spread out over the interval, it now sits at a single energy. For our levels, this energy is $\epsilon_n$ in the middle of the $n$-th interval (Einstein's $n \varepsilon$ sits at the lower edge due to the missing zero-point energy).

Today, we describe such spikes with Dirac delta distributions, but when Einstein submitted his paper in November 1906, Dirac was only 4 years old (he introduced the delta function in 1927). We use the Dirac delta here for convenience. Quantization thus replaces the density of states:

$$
\begin{align*}
  g_\text{classic}(E) = \underbrace{\frac{1}{\hbar \omega}}_{\substack{\text{one state per } \hbar \omega, \\ \text{spread out}}}
  \quad \overset{\text{(quantization)}}{\longmapsto} \quad
  g(E) = \underbrace{\sum_{n = 0}^\infty \delta(E - \epsilon_n)}_{\substack{\text{one state per } \hbar \omega, \\ \text{at } \epsilon_n}}
\end{align*}
$$

Note how, just like for $g(E)$, the unit of the Dirac delta function $\delta(E - \epsilon_n)$ is $1/\text{energy}$. Apart from the changed density, everything else stays the same and we get:

$$
\begin{align*}
  z = \int_0^\infty g(E) \, e^{-\beta E} \,\mathrm{d}E
    = \sum_{n = 0}^\infty \int_0^\infty \delta(E - \epsilon_n) \, e^{-\beta E} \,\mathrm{d}E
    = \sum_{n = 0}^\infty e^{-\beta \epsilon_n}
\end{align*}
$$

**So the sum over levels on the right-hand side is essentially the classical integral, but with a quantized density of states.** This also shows why we can't simply restrict the phase-space integral to the ellipses $\mathcal{H} = \epsilon_n$ as this would just result in $z=0$ (curves have no area). It is not enough to only say _which_ energies are allowed. We also have to say _how many states_ sit at each allowed energy. In our case, this is exactly one state per energy level, see @eq:one-state-per-level.


## Einstein model in the canonical ensemble

All we did in the above section was to show that taking the quantization of the energy levels into account leads to a modified density of states $g(E)$, which in turn gives rise to the partition function we know from the canonical ensemble:

$$
z = \sum_{n = 0}^\infty e^{-\beta \epsilon_n}
$$

Let's plug the energy levels $\epsilon_n = \hbar \omega (\frac{1}{2} + n)$ into it:

$$
\begin{align*}
  z &= \sum_{n = 0}^\infty e^{-\beta \epsilon_n}
    = \sum_{n = 0}^\infty e^{-\beta \hbar \omega / 2 - n \beta \hbar \omega} \\
    &= e^{-\beta \hbar \omega / 2} \sum_{n = 0}^\infty \left(e^{-\beta \hbar \omega}\right)^n \\
    &\explain{\text{geometric series: } \sum_{n = 0}^\infty q^n = \frac{1}{1 - q} \text{ for } |q| < 1 \\
     \text{since } T > 0: \ 0 < \underbrace{e^{-\beta \hbar \omega}}_{\eqqcolon q} < 1} \\
    &= \frac{e^{-\beta \hbar \omega / 2}}{1 - e^{-\beta \hbar \omega}}
\end{align*}
$$

### Mean energy

Again, the whole system consists of $N$ independent, distinguishable oscillators, so the partition function is $Z = z^N$. The mean energy of one oscillator follows from its partition function $z = \sum_n e^{-\beta \epsilon_n}$ via the ensemble average:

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

The first term $N \hbar \omega / 2$ is the zero-point energy, which does not depend on temperature $T$. The second term counts the excited quanta: $\bar{n}$ is their mean number per oscillator, the so-called mean occupation number. It is the Bose–Einstein distribution $1 / (e^{\beta (\epsilon - \mu)} - 1)$ evaluated at the quantum energy $\epsilon = \hbar \omega$ with chemical potential $\mu = 0$ (number of quanta not conserved). It depends on temperature via $\beta = 1 / (k_B T)$.

### Comparison with Einstein's original result

With his comb of spikes in $\omega(E)$, Einstein evaluates the mean energy on p.&nbsp;183 just like we did, only without the zero-point energy. Plugging in the quantum hypothesis, he arrives at equation <span class="no-ligatures">(7)</span>:

> [!de]
>
> <figure class="image clickable">
>   <img src="{{'/blog/2026/einstein-solid/einstein-equation-7.png' | relative_url }}"
>        alt="Excerpt from Einstein's 1906 paper: 'Setzt man noch ε = (R/N) β ν (gemäß der Quantenhypothese), so erhält man hieraus: (7) Ē = (R/N) β ν / (e^(βν/T) − 1)'" />
> </figure>
>
> [!en] If we further set $\varepsilon = (R/N)\,\beta \nu$ (according to the quantum hypothesis), we obtain from this: [equation <span class="no-ligatures">(7)</span>]

Well, it's maybe not directly obvious that this is the same result. Here is a translation of Einstein's symbols into our modern notation:

- $R$ is the ideal gas constant and $N$ is the number of molecules in one mole (Avogadro's number, today $N_A$). Their ratio is the Boltzmann constant: $R / N = k_B$.
- Einstein's $\beta$ is **not** our inverse temperature $\beta = 1/(k_B T)$. Einstein uses the constant $h / k_B$ from Planck's radiation law. To keep the two apart, we write Einstein's constant as $\beta_E \coloneqq h / k_B$. Then Planck's constant can be written as $h = (R/N)\,\beta_E$.
- $\nu$ is the ordinary frequency of the oscillator: $h \nu = \hbar \omega$.
- $\varepsilon$ is the energy quantum: $\varepsilon = (R/N)\,\beta_E \nu = k_B \cdot \frac{h}{k_B} \cdot \nu = h \nu = \hbar \omega$ (spacing between our energy levels $\epsilon_n$).
- In the exponent, $\frac{\beta_E \nu}{T} = \frac{h \nu}{k_B T} = \frac{\hbar \omega}{k_B T}$, which is $\beta \hbar \omega$ in our notation.
- $\bar{E}$ is the mean energy of a *single* oscillator, not of the whole system: $\bar{E} = E / N = \langle \epsilon \rangle$.

So Einstein's equation is indeed equivalent to our result @eq:energy for the mean energy per oscillator, up to the zero-point energy $\hbar \omega / 2$ (independent of $T$):

$$
\begin{align*}
  \bar{E} = \frac{\hbar \omega}{e^{\beta \hbar \omega} - 1} = \hbar \omega \, \bar{n}
\end{align*}
$$

This zero-point energy was not known in 1906, when Einstein used the energy levels $n h \nu$, which start at zero. The idea of an energy $h \nu / 2$ at absolute zero first appeared in Planck's "second quantum theory" of 1911/12. In 1913, Einstein explored it together with Otto Stern in a [paper](https://zenodo.org/records/1424262). The well-known levels $(n + \tfrac{1}{2}) \hbar \omega$ only became established in 1925 with the new quantum mechanics by Heisenberg. Since the zero-point energy only shifts all energy levels by the same temperature-independent constant, it drops out when we take the derivative for the heat capacity $C = \pdv{E}{T}$. Einstein's 1906 results therefore remain valid.


## Energy $E$ for low and high $T$

Let us now consider the limit of the energy of the system @eq:energy for low and high temperatures. For **low temperatures** $T \to 0$, we have $\beta \hbar \omega = \frac{\hbar \omega}{k_B T} \to \infty$, so this is the easier limit as $1/(e^{\beta \hbar \omega} - 1) \to 0$. Then what is left of @eq:energy is the zero-point energy and each oscillator is in its ground state:

$$
T \to 0 \quad \implies \quad E \to \frac{N \hbar \omega}{2}
$$

Next, on to the **high-temperature** limit $T \to \infty$, where we need to do a bit more work since $\beta \hbar \omega = \frac{\hbar \omega}{k_B T} \to 0$ and thus $1/(e^{\beta \hbar \omega} - 1) \to \infty$ as the exponential approaches $1$. So the energy diverges, but we want to know in which way. Let us denote $x \coloneqq \beta \hbar \omega$. We have seen that $x \to 0$ as $T \to \infty$, so we can Taylor-expand $e^x$ around $x = 0$:

$$
\frac{1}{e^x - 1} = \frac{1}{x + \frac{x^2}{2} + \mathcal{O}(x^3)}
$$

This doesn't seem to help a lot since we still have a $1/x$ divergence. But we can factor out $x$ in the denominator:

$$
\frac{1}{e^x - 1}
= \frac{1}{x} \frac{1}{\left(1 + \frac{x}{2} + \mathcal{O}(x^2)\right)}
$$

Since $x \approx 0$, the $x/2$ and higher-order terms are small compared to the $1$ in the denominator. Let us show a quick fact on the side: $(1+\delta)^k \approx 1 + k \delta$ for $|\delta| \ll 1$ and $k \in \mathbb{R}$. We can see this by Taylor-expanding $(1+\delta)^k$ around $\delta = 0$:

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

Here is the whole derivation for $x \to 0$ in one place:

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

So in the Einstein model, $E \approx N k_B T$ for high temperatures. This is exactly the classical limit from @eq:energy-classic, as expected. It's funny to see how the zero-point term $1/2$ cancels nicely with the factor $1/2$ we got from the Taylor expansion of $e^x$.

<figure class="ec-plot" data-plot="energy" aria-label="Plot of the mean energy E over N hbar omega against k_B T over hbar omega. The Einstein curve starts at the zero-point energy 1/2 at low temperatures and approaches the classical line E = N k_B T at high temperatures."></figure>


## Heat capacity

Last but not least, we can compute the heat capacity $C = \pdv{E}{T}$ from the mean energy @eq:energy:

$$
\begin{align*}
C = \pdv{E}{T}
  &= \partial_T
    \left\{N \hbar \omega \left(\frac{1}{2} + \frac{1}{e^{\beta \hbar \omega} - 1}\right)\right\}\\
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

Cf. Einstein's equation <span class="no-ligatures">(8)</span> in his [paper](https://zenodo.org/records/1424081). The quantity $\theta \coloneqq \hbar \omega / k_B$ is called the Einstein temperature (Einstein's $\beta_E \nu$). It has the dimension of a temperature, so $C / (N k_B)$ only depends on the dimensionless ratio $\theta / T$. Since $\theta \sim \omega$, the oscillation frequency determines this characteristic temperature scale.

Now on to the temperature limits. With $x = \beta \hbar \omega = \theta / T$ from before, the heat capacity reads $C = N k_B \, x^2 e^x / (e^x - 1)^2$. For **low temperatures** $T \to 0$, we have $x \to \infty$, so the $1$ in $e^x - 1$ becomes negligible:

$$
\begin{align*}
C \approx N k_B \frac{x^2 e^x}{(e^x)^2}
= N k_B \, x^2 e^{-x}
\to 0
\end{align*}
$$

since $e^{-x}$ decays faster than any power of $x$ grows.

For **high temperatures** $T \to \infty$, we have $x \to 0$, so we use the same Taylor expansion $e^x = 1 + x + \mathcal{O}(x^2)$ as for the energy $E$:

$$
\begin{align*}
C &= N k_B \frac{x^2 e^x}{(e^x - 1)^2}
  = N k_B \frac{x^2 \bigl(1 + \mathcal{O}(x)\bigr)}{\bigl(x + \mathcal{O}(x^2)\bigr)^2} \\
  &\explain{\text{factor out } x \text{ in the denominator: } x + \mathcal{O}(x^2) = x \bigl(1 + \mathcal{O}(x)\bigr)} \\
  &= N k_B \frac{x^2 \bigl(1 + \mathcal{O}(x)\bigr)}{x^2 \bigl(1 + \mathcal{O}(x)\bigr)^2}
  = N k_B \frac{1 + \mathcal{O}(x)}{\bigl(1 + \mathcal{O}(x)\bigr)^2}
  \to N k_B
\end{align*}
$$

So at high temperatures (classical limit), we recover the Dulong–Petit law $C = 3 N_A k_B$ for $N = 3 N_A$. At low temperatures, $C \approx N k_B (\theta / T)^2 e^{-\theta / T}$ vanishes exponentially as $T \to 0$.

<figure class="ec-plot" data-plot="heat" aria-label="Plot of the heat capacity C over N k_B against T over theta. The Einstein curve is zero at T = 0, rises steeply around T of about theta / 4 and approaches the classical value C = N k_B at high temperatures."></figure>

Compare this with Einstein's original figure from his [paper](https://zenodo.org/records/1424081). C'mon Einstein, you could have included some axis labels! The horizontal axis is $T / \theta$ in our notation. The vertical axis is the molar heat capacity in $\mathrm{cal} / (\mathrm{mol} \cdot \mathrm{K})$, so it approaches $3R \approx 5.96$ at high temperatures. The dashed line is his equation <span class="no-ligatures">(8)</span>, the circles are measurements on diamond by H. F. Weber.

<figure class="image clickable text-width">
  <img src="{{'/blog/2026/einstein-solid/einstein-heat-capacity.png' | relative_url }}"
       alt="Einstein's 1906 figure: molar heat capacity of diamond (vertical axis, 0 to 6 cal per mol and kelvin) against T over theta (in our notation, horizontal axis, 0 to 1). A dashed theoretical curve rises from zero near 0.1, passes about 2.6 at 0.3 and levels off towards 6. Circles mark measured values that follow the curve closely." />
</figure>


## Outlook

We have seen how Einstein's model of a solid as a collection of independent harmonic oscillators and the quantization of their energy states lead to a temperature-dependent heat capacity that agrees with the Dulong–Petit law at high temperatures and vanishes at low temperatures. This was a significant step in understanding the thermal properties of solids.

However, the Einstein model predicts an exponential decay of the heat capacity at low temperatures, which does not match experimental observations. In reality, the lattice contribution to the heat capacity of solids follows a $T^3$ law at low temperatures. Einstein's model is wrong in its assumption of independent oscillators with a single frequency. In a real solid, the atoms are coupled to their neighbors, so they don't vibrate independently. Instead, they move collectively as waves through the crystal with different frequencies. Similar to the energy of a single oscillator, the energy of each such lattice wave is quantized in steps of $\hbar \omega$. These quantized excitations of the lattice vibrations are called _phonons_.

The wrong low-temperature behavior was resolved by Peter Debye in 1912, who introduced the Debye model, which considers a continuous spectrum of vibrational modes and correctly predicts the $T^3$ law at low temperatures. But that's for another blog post ;)

<small>_Thanks a lot for the in-depth review by Amelie Olivia Rürup and Martin Dermendzhiev. They suggested many improvements and corrections._</small>

[^molar]: The heat capacity $C = \partial E / \partial T$ of a system grows with the amount of material, e.g. for 42 moles, you get 42 times the heat capacity of one mole. To compare materials, one divides by the number of moles $n_\text{mol}$, which gives the molar heat capacity $C_m \coloneqq C / n_\text{mol}$. For exactly one mole, $C$ and $C_m$ are the same. So setting $n_\text{mol} = 1$ is just a convenient choice to simplify the notation.

[^semiclassical]: This is a semiclassical argument where we count one state per phase-space area $h$. A quantum state is not sharply bounded in phase space, but rather smeared out (uncertainty principle). This means every state accounts for an area of $h$ only on average, i.e. when counting many states. For the harmonic oscillator, this is even exact in the sense that each ring between $\mathcal{H} = n \hbar \omega$ and $\mathcal{H} = (n + 1) \hbar \omega$ has an area of exactly $\Omega((n + 1) \hbar \omega) - \Omega(n \hbar \omega) = 2 \pi \hbar = h$ (with $\Omega(E) = 2 \pi E / \omega$) and contains exactly one energy level $\epsilon_n$.
