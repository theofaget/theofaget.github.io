// Rendu : particules, nucléons, éclats, et la passe finale (aberration, onde de choc, grain).

export const particleVert = /* glsl */ `
attribute vec2 aRef;
uniform sampler2D tPos, tVel, tSeed, tTarget;
uniform float uPx, uSize, uAlpha, uHold, uMorph, uHeat;
uniform vec3 uDust, uTint, uHot, uPaper, uSignal;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 p = texture2D(tPos, aRef).xyz;
  vec3 v = texture2D(tVel, aRef).xyz;
  vec4 seed = texture2D(tSeed, aRef);
  vec4 target = texture2D(tTarget, aRef);

  float speed = length(v);
  float bound = step(seed.w, uHold);
  vec3 col = mix(uDust, uTint, bound * 0.9);
  col = mix(col, uHot, smoothstep(1.2, 9.0, speed) * 0.85);
  col *= 1.0 + uHeat * 2.5;

  // Dans la case : le papier pour le cadre et le texte, le jaune pour Th
  float m = smoothstep(0.35, 1.0, uMorph);
  float isTh = step(1.5, target.w);
  vec3 caseCol = mix(uPaper, uSignal, isTh) * (0.9 + seed.y * 0.5);
  col = mix(col, caseCol, m * step(0.5, target.w));
  float spark = pow(seed.z, 14.0);              // de rares grains bien plus lumineux
  float a = mix((0.35 + seed.y * 0.55 + spark * 2.5) * mix(1.0, 0.55, bound), step(0.5, target.w) * 0.8 + 0.02, m);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float s = uSize * (0.55 + seed.z * 0.9 + spark * 1.2);
  gl_PointSize = max(1.0, s * uPx / -mv.z);
  vColor = col;
  vAlpha = a * uAlpha;
}`;

export const particleFrag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25) discard;
  float f = smoothstep(0.25, 0.0, d);
  gl_FragColor = vec4(vColor * f * f * vAlpha, 1.0);
}`;

export const nucleonVert = /* glsl */ `
attribute float aKind;   // 0 proton, 1 neutron
attribute float aGlow;
varying vec3 vN, vV;
varying float vKind, vGlow;
void main() {
  vec4 world = instanceMatrix * vec4(position, 1.0);
  vec4 mv = modelViewMatrix * world;
  vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vV = normalize(-mv.xyz);
  vKind = aKind;
  vGlow = aGlow;
  gl_Position = projectionMatrix * mv;
}`;

export const nucleonFrag = /* glsl */ `
uniform vec3 uProton, uNeutron, uTint;
uniform float uHeat;
varying vec3 vN, vV;
varying float vKind, vGlow;
void main() {
  vec3 n = normalize(vN);
  float diff = 0.08 + 0.62 * pow(max(dot(n, normalize(vec3(-0.45, 0.65, 0.6))), 0.0), 1.4);
  float rim = pow(1.0 - max(dot(n, vV), 0.0), 3.2);
  vec3 base = mix(uProton, uNeutron, vKind);
  vec3 col = base * diff + uTint * rim * 0.55;
  col += base * vGlow * 1.1;
  col += uTint * uHeat * 2.5;
  gl_FragColor = vec4(col, 1.0);
}`;

export const spriteVert = /* glsl */ `
attribute float aSize;
attribute vec4 aColor;
uniform float uPx;
varying vec4 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx / -mv.z;
  vColor = aColor;
}`;

export const spriteFrag = /* glsl */ `
varying vec4 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25 || vColor.a <= 0.0) discard;
  float f = smoothstep(0.25, 0.0, d);
  gl_FragColor = vec4(vColor.rgb * f * f * vColor.a, 1.0);
}`;

export const finalFrag = /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime, uCA, uGrain, uVignette, uWhite, uFlash, uExposure, uAspect;
uniform vec2 uCenter;
uniform float uShockR, uShockAmp;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;

  // Onde de choc : l'image se réfracte le long d'un anneau
  vec2 rel = (uv - uCenter) * vec2(uAspect, 1.0);
  float len = length(rel) + 1e-4;
  float ring = exp(-pow((len - uShockR) / 0.07, 2.0));
  uv -= (rel / len) * ring * uShockAmp * vec2(1.0 / uAspect, 1.0);

  // Aberration chromatique, plus forte sur les bords
  vec2 off = (uv - 0.5) * (uCA * (0.35 + dot(uv - 0.5, uv - 0.5) * 2.0));
  vec3 col;
  col.r = texture2D(tDiffuse, uv + off).r;
  col.g = texture2D(tDiffuse, uv).g;
  col.b = texture2D(tDiffuse, uv - off).b;

  // Exposition à la manière d'une pellicule
  col = 1.0 - exp(-col * uExposure);

  vec2 q = vUv - 0.5;
  col *= 1.0 - dot(q, q) * uVignette;
  col += uFlash * vec3(0.72, 0.8, 1.0);
  // Le blanc naît au centre et gagne tout l'écran ; en repartant, il se referme comme un iris
  float cl = length((vUv - uCenter) * vec2(uAspect, 1.0));
  float w = clamp(uWhite * 1.75 - cl * (1.0 - uWhite) * 1.5, 0.0, 1.0);
  col = mix(col, vec3(1.0), w * w * (3.0 - 2.0 * w));

  // Grain : calculé sur le pixel réel, sans motif de repliement
  vec2 fc = mod(gl_FragCoord.xy, 512.0) + mod(uTime * 60.0, 64.0);
  float g = fract(sin(dot(fc, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col += g * uGrain * (1.0 - uWhite);

  gl_FragColor = vec4(col, 1.0);
}`;

export const fullscreenVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
