"""Renders the social media preview image: the specific heat of the Einstein solid.

uv pip install numpy matplotlib pillow
uv run _blog/2026/einstein-canonical/preview.py

or, without installing anything into the environment:
uv run --no-project --with numpy --with matplotlib --with pillow _blog/2026/einstein-canonical/preview.py
"""

from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib import font_manager  # noqa: E402
from PIL import Image  # noqa: E402

HERE = Path(__file__).resolve().parent

# Fonts
FONTS = HERE.parents[2] / "assets" / "fonts"
for name in [
    "Vermiglione-SemiBold.otf",
    "Vermiglione-Medium.otf",
    "Vermiglione-MediumItalic.otf",
]:
    font_manager.fontManager.addfont(str(FONTS / name))

# Palette (as in einstein-canonical.css)
PAPER = "#fffdf9"
INK = "#2b231d"
ACCENT = "#88593a"
CURVE = "#2f6b8a"
AXIS = "#b3a493"
GUIDE = "#ece1d3"

# (1.91 : 1) ratio recommended for Open Graph images
WIDTH, HEIGHT = 1200, 630
RESOLUTION = 2
PALETTE_COLORS = 256  # reduce file size

# Plot area in pixels (origin bottom left)
ORIGIN = (120, 100)
X_END = 1110
Y_END = 560
T_MAX = 2.0  # in units of the Einstein temperature θ
C_HEIGHT = 380  # pixels for C = N k_B

# Text block (pixels from the left and from the top)
TEXT_LEFT = 440
TEXT_TOP = 245
TEXT_GAP = 8  # between title, subtitle and site name


def specific_heat(t: np.ndarray) -> np.ndarray:
    """C / N k_B of the Einstein solid with t = T / θ."""
    u = 1 / t
    return u**2 * np.exp(-u) / np.expm1(-u) ** 2


def main() -> None:
    fig = plt.figure(figsize=(WIDTH / 100, HEIGHT / 100), dpi=100)
    fig.patch.set_facecolor(PAPER)
    ax = fig.add_axes((0, 0, 1, 1))
    ax.set_xlim(0, WIDTH)
    ax.set_ylim(0, HEIGHT)
    ax.axis("off")

    x0, y0 = ORIGIN
    sx = (X_END - 30 - x0) / T_MAX

    # classical limit as a faint guide
    ax.plot([x0, X_END - 30], [y0 + C_HEIGHT] * 2, color=GUIDE, linewidth=2)

    # axes with arrow heads
    arrow = dict(arrowstyle="-|>,head_length=0.7,head_width=0.3", color=AXIS, lw=2)
    ax.annotate("", xy=(X_END, y0), xytext=(x0 - 1, y0), arrowprops=arrow)
    ax.annotate("", xy=(x0, Y_END), xytext=(x0, y0 - 1), arrowprops=arrow)
    label = dict(
        fontfamily="Vermiglione",
        fontstyle="italic",
        fontweight="medium",
        fontsize=34,
        color=INK,
    )
    ax.text(X_END, y0 - 22, "T", ha="center", va="top", **label)
    ax.text(x0 - 26, Y_END, "C", ha="right", va="center", **label)

    t = np.linspace(1e-3, T_MAX, 1000)
    ax.plot(
        x0 + sx * t,
        y0 + C_HEIGHT * specific_heat(t),
        color=CURVE,
        linewidth=5,
        solid_capstyle="round",
        zorder=10,  # on top of the axes
    )

    # title under the plateau of the curve, stacked with equal gaps
    font = dict(fontfamily="Vermiglione", va="top", linespacing=1.15)
    blocks = [
        dict(s="Einstein solid", fontsize=44, fontweight="semibold", color=INK),
        dict(
            s="How quantized oscillators explain\nthe specific heat of solids",
            fontsize=26,
            fontweight="semibold",
            color=INK,
        ),
        dict(s="splines.me", fontsize=19, fontweight="medium", color=ACCENT),
    ]
    renderer = fig.canvas.get_renderer()
    top = HEIGHT - TEXT_TOP
    for block in blocks:
        text = fig.text(TEXT_LEFT / WIDTH, top / HEIGHT, **font, **block)
        height = text.get_window_extent(renderer).height * 100 / fig.dpi
        top -= height + TEXT_GAP

    out = HERE / "preview.png"
    fig.savefig(out, dpi=100 * RESOLUTION, facecolor=PAPER)
    image = Image.open(out).convert("RGB")
    image.quantize(PALETTE_COLORS, method=Image.Quantize.FASTOCTREE).save(
        out, optimize=True
    )
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
