// geom26/transfo_etapes.frag — étapes au clic
uniform int u_clickCount;

const vec2 D = vec2(0.0, 1.0);
const vec2 X = vec2(0.643, 0.766);

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float hh = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * hh);
}
float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }
float h(float c) { return c * c * c; }     // h(c) = c³

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * 0.8);
  vec3 col = vec3(1.0);
  int nc = u_clickCount;

  vec2 C = vec2(0.0, X.y);               // c = <x,d>
  float ck = X.y;
  float hk = h(ck);
  vec2 H = vec2(0.0, hk);                // h(c)·d
  float r = sqrt(max(1.0 - hk * hk, 0.0));// = α|z| : portée jusqu'au cercle
  vec2 E = vec2(sign(X.x) * r, hk);      // extrémité sur le cercle

  // --- clic 0 : décomposition x = c·d + z ---
  col = mix(col, vec3(0.15,0.15,0.2), aaf(abs(length(uv)-1.0)-0.006));  // cercle
  col = mix(col, vec3(0.1), aaf(sdSeg(uv, vec2(0.0), D)-0.006));        // d noir
  col = mix(col, vec3(0.85,0.1,0.1), aaf(sdSeg(uv, C, X)-0.005));       // z rouge
  col = mix(col, vec3(0.1,0.35,1.0), aaf(length(uv - X)-0.04));         // x bleu
  col = mix(col, vec3(0.0,1.0,0.0), aaf(length(uv - C)-0.035));         // c vert
  col = mix(col, vec3(0.1), aaf(length(uv)-0.03));                      // O
  col = mix(col, vec3(0.1), aaf(length(uv - D)-0.04));                  // sommet de d

  // --- clic 1 : point h(c) sur d ---
  if (nc >= 1)
    col = mix(col, vec3(1.0,0.5,0.1), aaf(length(uv - H)-0.04));         // h(c)d orange

  // --- clic 2 : vecteur ⊥ d depuis h(c) jusqu'au cercle (= αz) ---
  if (nc >= 2) {
    col = mix(col, vec3(0.85,0.1,0.1), aaf(sdSeg(uv, H, E)-0.005));      // αz rouge
    col = mix(col, vec3(0.62,0.25,0.95), aaf(length(uv - E)-0.04));      // extrémité sur le cercle
  }

  fragColor = vec4(col, 1.0);
}
