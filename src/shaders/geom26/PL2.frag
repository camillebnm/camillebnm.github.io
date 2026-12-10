uniform int u_clickCount;

const int N = 24;
const mat2 A =  1.5*mat2(1.0, 0.3, 0.4, 0.45);  

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * .9);
  vec3 col = vec3(1.0);
  int c = u_clickCount;

  // a : centre avant le 1er clic, puis position du dernier clic
  vec2 muv = (2.0 * abs(iMouse.zw) - iResolution.xy) / (iResolution.y * 1.1);
  vec2 a = length(iMouse.zw) < 1e-3 ? vec2(0.0) : muv;
  float la = length(a);

if (length(iMouse.zw) > 1e-3 && length(muv) <= 1.0) a = muv;   // clic dans le cercle seulement, sinon a = centre

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.006)); // cercle
  col = mix(col, vec3(0.1), aaf(length(uv) - 0.03));                          // centre O
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(length(uv - a) - 0.035));        // a (violet)

  float dX = 1e5, dAx = 1e5, dPj = 1e5, dRad = 1e5, dEll = 1e5;
  for (int k = 0; k < N; k++) {
    float t0 = 6.28318 * float(k) / float(N);
    float t1 = 6.28318 * float(k + 1) / float(N);
    vec2 x0 = vec2(cos(t0), sin(t0));
    vec2 x1 = vec2(cos(t1), sin(t1));
    vec2 y0 = A * (x0 + a);                           // A(x + a)
    vec2 y1 = A * (x1 + a);
    vec2 pj0 = y0 / max(length(y0), 1e-6);           // A(x+a)/|A(x+a)|
    dX   = min(dX,   length(uv - x0) - 0.03);
    dAx  = min(dAx,  length(uv - y0) - 0.03);
    dPj  = min(dPj,  length(uv - pj0) - 0.03);
    dRad = min(dRad, sdSeg(uv, y0, pj0));
    dEll = min(dEll, sdSeg(uv, y0, y1));
  }

  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(dX));                 // x (bleu)
  if (c >= -1) {                                                  // clic 1 : A(x+a)
    col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dEll - 0.006));
    col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dAx - 0.03));
  }
  if (c >= -1) {                                                  // clic 2 : renormalisation
    col = mix(col, vec3(0.9, 0.2, 0.55), aaf(dRad - 0.004));
    col = mix(col, vec3(0.1, 0.7, 0.3), aaf(dPj - 0.03));
  }

  fragColor = vec4(col, 1.0);
}
