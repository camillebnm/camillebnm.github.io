uniform int u_clickCount;

const int N = 24;
const mat2 A = 1.5*mat2(1.0, 0.3, 0.4, 0.45);   // det ≈ 0.05 : ellipse très aplatie, proche d'une projection

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaf(float d) { float w = fwidth(d); return 1.0 - smoothstep(-w, w, d); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * 0.9);
  vec3 col = vec3(1.0);
  int c = u_clickCount;

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.008));  // cercle
  col = mix(col, vec3(0.1), aaf(length(uv) - 0.03));                     // centre O

  float dX = 1e5, dAx = 1e5, dPj = 1e5, dRad = 1e5, dEll = 1e5;
  for (int k = 0; k < N; k++) {
    float a0 = 6.28318 * float(k) / float(N);
    float a1 = 6.28318 * float(k + 1) / float(N);
    vec2 x0 = vec2(cos(a0), sin(a0));
    vec2 x1 = vec2(cos(a1), sin(a1));
    vec2 ax0 = A * x0;
    vec2 ax1 = A * x1;
    vec2 pj0 = ax0 / max(length(ax0), 1e-6);          // Ax/|Ax|
    dX   = min(dX,   length(uv - x0) - 0.03);
    dAx  = min(dAx,  length(uv - ax0) - 0.03);
    dPj  = min(dPj,  length(uv - pj0) - 0.03);
    dRad = min(dRad, sdSeg(uv, ax0, pj0));
    dEll = min(dEll, sdSeg(uv, ax0, ax1));
  }

  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(dX));                // x sur le cercle (bleu)

  if (c >= 1) {                                                 // clic 1 : image Ax
    col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dEll - 0.006));     // ellipse (orange)
    col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dAx - 0.03));       // points Ax
  }
  if (c >= 2) {                                                 // clic 2 : renormalisation
    col = mix(col, vec3(0.9, 0.2, 0.55), aaf(dRad - 0.004));    // rayons Ax → Ax/|Ax| (rose)
    col = mix(col, vec3(0.1, 0.7, 0.3), aaf(dPj - 0.03));       // Ax/|Ax| sur le cercle (vert)
  }

  fragColor = vec4(col, 1.0);
}
