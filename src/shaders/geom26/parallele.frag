// geom26/decomp_parallele2d.frag — vue alignée sur d
const vec2 D = vec2(0.0, 1.0);          // d : axe de la vue (non affiché)
const vec2 X = vec2(0.643, 0.766);      // x sur le cercle (référentiel méridien)

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * 0.8);
  vec3 col = vec3(1.0);

  vec2 C = vec2(0.0, X.y);               // c = proj de x sur d
  vec2 Z = X - C;                        // z = x - c·d
  float r = length(Z);                   // rayon du parallèle = |z|
  vec2 Xp = Z;                           // x projeté dans la vue alignée à d

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.006));      // cercle (sphère)
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(abs(length(uv) - r) - 0.006));       // parallèle : cercle de rayon |z|
  col = mix(col, vec3(0.85, 0.1, 0.1), aaf(sdSeg(uv, vec2(0.0), Xp) - 0.005));   // z = centre→x, rouge
  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(length(uv - Xp) - 0.04));              // point x, bleu
  col = mix(col, vec3(0.1), aaf(length(uv) - 0.03));                              // O, noir
  col = mix(col, vec3(0.0, 1.0, 0.0), aaf(length(uv) - 0.04));                     // c au centre, vert

  fragColor = vec4(col, 1.0);
}
