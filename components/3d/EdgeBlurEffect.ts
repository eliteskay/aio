import { Effect } from "postprocessing"
import { Uniform } from "three"

const fragmentShader = /* glsl */ `
uniform float strength;

void mainImage(
  const in vec4 inputColor,
  const in vec2 uv,
  out vec4 outputColor
) {
  vec2 center = vec2(0.5, 0.5);
  float dist = distance(uv, center);

  float blurStart = 0.25;
  float blurAmount = smoothstep(blurStart, 0.8, dist) * strength;

  vec4 color = vec4(0.0);
  for (int x = -4; x <= 4; x++) {
    for (int y = -4; y <= 4; y++) {
      vec2 offset = vec2(float(x), float(y)) * blurAmount * 0.002;
      color += texture2D(inputBuffer, uv + offset);
    }
  }

  color /= 81.0;
  outputColor = color;
}
`

export class EdgeBlurEffect extends Effect {
  constructor({ strength = 0.4 } = {}) {
    super("EdgeBlurEffect", fragmentShader, {
      uniforms: new Map([
        ["strength", new Uniform(strength)]
      ])
    })
  }
}
