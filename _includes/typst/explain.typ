// In aligned math: an arrow below the "=" of the rows around it, with an
// explanation next to it. The arrow grows along with the explanation.
//
//   $
//     a &= b \
//       &explain("product rule:" (f g)' = f' g + f g') \
//       &= c
//   $
//
// On the blog (HTML), the row gets the class "explain" and CSS draws the arrow and
// colors the text (_sass/_explain.scss). Elsewhere, e.g. in typst.app/play, Typst
// draws it.
#let explain(body) = context if target() == "html" {
  html.elem("mrow", attrs: (class: "explain"))[$#html.elem("mphantom")[$=$] #body$]
} else {
  let color = rgb("#88593a")
  let explanation = text(fill: color, size: 0.8em, $#body$)
  let height = calc.max((measure(explanation).height + 0.6em).to-absolute(), 1.8em.to-absolute())
  let arrow = box(width: 0.778em, height: height, baseline: height / 2 - 0.25em, {
    place(center + top, line(end: (0pt, height - 0.25em), stroke: 0.06em + color))
    place(center + bottom, polygon(fill: color, (-0.18em, -0.3em), (0.18em, -0.3em), (0em, 0em)))
  })
  $#arrow #explanation$
}
