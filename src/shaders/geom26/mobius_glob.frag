const int N = 16; // nb de points équidistants sur le cercle

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaf(float d) {
  float w = fwidth(d);
  return 1.0 - smoothstep(-w, w, d);
}

// M_w(x) = (1 - |w|^2)/|x - w|^2 * (x - w) - w
vec2 mobius(vec2 x, vec2 w) {
  vec2 d = x - w;
  float f = (1.0 - dot(w, w)) / max(dot(d, d), 1e-6);
  return f * d - w;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * 0.9);

  // omega = position souris si dans le cercle, sinon centre
  vec2 muv = (2.0 * iMouse.xy - iResolution.xy) / (iResolution.y * 1.1);
  vec2 omega = length(muv) <= 1.0 ? muv : vec2(0.0);

  vec3 col = vec3(1.0);

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0)-0.008)); // cercle

  float dIn = 1e5, dOut = 1e5, dLine = 1e5;
  for (int k = 0; k < N; k++) {
    float a0 = 6.28318 * float(k) / float(N);
    float a1 = 6.28318 * float(k + 1) / float(N);
    vec2 p0 = vec2(cos(a0), sin(a0));
    vec2 p1 = vec2(cos(a1), sin(a1));
    vec2 q0 = mobius(p0, omega);
    vec2 q1 = mobius(p1, omega);
    //dIn   = min(dIn,   length(uv - p0) - 0.025);
    dOut  = min(dOut,  length(uv - q0) - 0.025);
    dLine = min(dLine, sdSeg(uv, q0, q1));
  }

  col = mix(col, vec3(1.0, 0.6, 0.1),  aaf(dLine - 0.004)); // courbe image (orange)
  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(dIn));            // points d'entrée (bleu)
  col = mix(col, vec3(0.9, 0.2, 0.55), aaf(dOut));           // points image (rose #E6338C)
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(length(uv - omega) - 0.035)); // ω (violet)

  fragColor = vec4(col, 1.0);
}
