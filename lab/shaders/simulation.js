// GPGPU : positions et vitesses vivent dans deux textures, calculées à chaque image.
// Écrit à la main. Les samplers texturePosition et textureVelocity sont déclarés
// par GPUComputationRenderer ; `resolution` aussi.

export const velocityFrag = /* glsl */ `
uniform sampler2D tSeed;
uniform sampler2D tTarget;
uniform vec3  uNucleus;
uniform vec3  uPointer;
uniform float uTime, uDt;
uniform float uHold;          // part des particules qui rejoignent le noyau
uniform float uShell;         // rayon de la coquille autour du noyau
uniform float uSwirl;
uniform float uCurl;
uniform float uDamp;
uniform float uBound;
uniform float uAspect;
uniform float uPointerForce;  // > 0 : repousse, < 0 : attire
uniform float uPointerRadius;
uniform float uShockR, uShockAmp;
uniform float uExplode;
uniform float uMorph;

// Chaque composante ne dépend pas de sa propre coordonnée : le champ est à divergence nulle.
vec3 flow(vec3 p, float t) {
  vec3 a = vec3(
    sin(p.y * 1.31 + t) + cos(p.z * 0.73 - t * 0.6),
    sin(p.z * 1.13 - t * 0.8) + cos(p.x * 0.91 + t * 0.4),
    sin(p.x * 1.23 + t * 0.5) + cos(p.y * 0.83 - t * 0.7));
  vec3 q = p * 2.3 + a * 0.35;
  vec3 b = vec3(
    sin(q.y * 1.1 - t * 1.1) * cos(q.z * 0.9),
    sin(q.z * 1.2 + t * 0.9) * cos(q.x * 1.0),
    sin(q.x * 0.9 - t * 1.3) * cos(q.y * 1.1));
  return a + b * 0.55;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 p = texture2D(texturePosition, uv).xyz;
  vec3 v = texture2D(textureVelocity, uv).xyz;
  vec4 seed = texture2D(tSeed, uv);
  vec4 target = texture2D(tTarget, uv);
  vec3 acc = vec3(0.0);

  float free = 1.0 - uMorph;

  // Dérive libre : un fluide à grande échelle, plus un frémissement propre à chaque grain
  acc += flow(p * 0.62 + seed.xyz * 1.4, uTime * 0.2) * uCurl * free;

  // Chaque grain a sa région du nuage : la nébuleuse garde du volume au lieu de s'agglutiner
  vec3 toN = p - uNucleus;
  float inside = step(seed.w, uHold);
  vec3 homeDir = normalize(seed.xyz - 0.5 + 1e-4);
  float homeR = pow(fract(seed.w * 7.31), 0.45);
  vec3 home = homeDir * homeR * vec3(uBound * max(uAspect, 0.55), uBound * 0.9, uBound * 0.7);
  acc += (home - p) * 0.28 * free * (1.0 - inside);

  // Convergence vers le noyau : la particule rejoint sa place sur la coquille
  if (inside > 0.5) {
    vec3 dir = normalize(seed.xyz - 0.5 + 1e-4);
    float r = uShell * (1.0 + pow(fract(seed.w * 13.7), 5.0) * 1.9);
    vec3 slot = uNucleus + dir * r;
    acc += (slot - p) * 6.5 * free;
    acc += cross(normalize(vec3(0.25, 1.0, 0.1)), toN) * uSwirl * free;
  }

  // Champ de force du curseur
  vec3 toP = p - uPointer;
  float d2 = dot(toP.xy, toP.xy);
  float fall = exp(-d2 / (uPointerRadius * uPointerRadius));
  acc += normalize(toP + 1e-4) * fall * uPointerForce;
  acc += vec3(-toP.y, toP.x, 0.0) * fall * abs(uPointerForce) * 0.35;

  // Onde de choc et explosion
  float dn = length(toN) + 1e-4;
  vec3 radial = toN / dn;
  float band = exp(-pow((dn - uShockR) / 0.9, 2.0));
  acc += radial * band * uShockAmp;
  acc += radial * uExplode * (0.35 + seed.y);

  // Morphing : ressort vers la cible échantillonnée dans la case du tableau périodique
  if (target.w > 0.5) {
    float m = uMorph * uMorph;
    acc += (target.xyz - p) * mix(0.0, 11.0, m);
    acc -= v * 4.5 * m;
  } else {
    acc -= v * 1.6 * uMorph;
    acc += normalize(p + 1e-4) * 0.35 * uMorph;
  }

  v += acc * uDt;
  v *= pow(uDamp, uDt * 60.0);
  gl_FragColor = vec4(v, 1.0);
}`;

export const positionFrag = /* glsl */ `
uniform float uDt, uMorph;
uniform sampler2D tTarget;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 p = texture2D(texturePosition, uv);
  vec3 v = texture2D(textureVelocity, uv).xyz;
  vec3 next = p.xyz + v * uDt;
  // Fin du morphing : on rejoint la cible directement. Sur les téléphones limités à des flottants
  // 16 bits, les derniers micro-déplacements seraient perdus par manque de précision.
  vec4 target = texture2D(tTarget, uv);
  if (target.w > 0.5) next = mix(next, target.xyz, smoothstep(0.8, 1.0, uMorph) * min(1.0, uDt * 3.5));
  gl_FragColor = vec4(next, p.w);
}`;
