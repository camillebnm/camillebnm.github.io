const vec2 D = vec2(0.0, 1.0);          // d vers le haut, touche le cercle en (0,1)
const vec2 X = vec2(0.643, 0.766);      // x sur le cercle

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * .8);
  vec3 col = vec3(1.0);

  vec2 C = vec2(0.0, X.y);               // c = proj de x sur d  (x·d = X.y)
  // z = X - C  (vecteur horizontal)

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.006));      // cercle
col = mix(col, vec3(0.1), aaf(sdSeg(uv, vec2(0.0), D) - 0.006));          // d en noir
// trait O→x supprimé :
col = mix(col, vec3(0.85, 0.1, 0.1), aaf(sdSeg(uv, C, X) - 0.005));       // z en rouge
  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(length(uv - X) - 0.04));              // point x
col = mix(col, vec3(0.1), aaf(length(uv - D) - 0.04));
  col = mix(col, vec3(0., 1., 0.), aaf(length(uv - C) - 0.035));             // point c
  col = mix(col, vec3(0.1), aaf(length(uv) - 0.03));                             // O

  fragColor = vec4(col, 1.0);
}
