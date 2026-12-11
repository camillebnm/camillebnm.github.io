// geom26/transfo_h.frag — h change selon le nombre de clics (mod 3)
uniform int u_clickCount;

const int N = 24;

float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }
float h1(float c) { return 2.*pow(((c+1.)/2.), 1./4.) -1.; }   // 0 clic : vers le pôle +d


float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float hh = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * hh);
}

float hsel(float c, int s) {
  return h1(c);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * 0.95);
  vec3 col = vec3(1.0);
  int sel = u_clickCount % 3;

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.006));  // cercle

  float dY = 1e5;
  for (int k = 0; k < N; k++) {
    float th = 6.28318 * float(k) / float(N);
    vec2 xk = vec2(cos(th), sin(th));
    float ck = xk.y;                          // c_k = <x_k, d>, d = (0,1)
    float hk = hsel(ck, sel);
    float ak = sqrt(max((1.0 - hk * hk) / max(1.0 - ck * ck, 1e-6), 0.0));
    vec2 yk = vec2(ak * xk.x, hk);            // y_k sur le cercle
    dY = min(dY, length(uv - yk) - 0.045);
  }
  col = mix(col, vec3(0.1), aaf(sdSeg(uv, vec2(0.0), vec2(0.0, 1.0)) - 0.006));  // axe d, noir
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(dY));   // images y_k (violet)

  fragColor = vec4(col, 1.0);
}
