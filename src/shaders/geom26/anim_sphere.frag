// geom26/quantite.frag — sphère + quantité animée
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vColor;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i),               hash(i + vec3(1,0,0)), u.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y),
    u.z);
}

void main() {
  vec3 pos = normalize(vPosition);
  vec3 n = normalize(vNormal);
  vec3 L = normalize(vec3(0.5, 0.8, 0.6));

  // sphère claire
  vec3 base = vec3(0.92 + 0.08 * max(dot(n, L), 0.0));

  // quantité animée : 2 octaves de bruit qui dérivent
  float t = iTime * 0.8;
  float q = 0.6 * noise(pos * 2.5 + vec3(0.0, t, 0.5 * t))
          + 0.4 * noise(pos * 6.0 - vec3(t, 0.0, 0.3 * t));
  q = clamp(q, 0.0, 1.0);

  // heatmap bleu → rouge
  vec3 col = mix(base, mix(vec3(0.1, 0.3, 0.9), vec3(0.9, 0.15, 0.1), smoothstep(0.25, 0.75, q)), 0.85);

  gl_FragColor = vec4(col, 1.0);
}
