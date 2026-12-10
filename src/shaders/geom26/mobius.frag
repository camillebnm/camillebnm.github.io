uniform int u_clickCount;
uniform float u_clickTimes[100];

const vec2 X = vec2(-1.0, 0.0);       // x sur le cercle (bleu, 1er clic)
const vec2 OMEGA = vec2(-0.25, 0.35); // omega (violet, 2e clic)
const vec2 O = vec2(0.0);            // centre

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// anti-aliasing adaptatif (~1 px)
float aaf(float d) {
  float w = fwidth(d);
  return 1.0 - smoothstep(-w, w, d);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2. * fragCoord - iResolution.xy) / (iResolution.y*0.9);
  vec3 col = vec3(1.0);
  int c = u_clickCount;

  // intersections droite (X, OMEGA) / cercle unité
  vec2 d = OMEGA - X;
  float a = dot(d, d);
  float b = 2.0 * dot(X, d);
  float cc = dot(X, X) - 1.0;
  float disc = b * b - 4.0 * a * cc;
  vec2 A = X, B = X;
  if (disc > 0.0) {
    float s = sqrt(disc);
    A = X + ((-b - s) / (2.0 * a)) * d;
    B = X + ((-b + s) / (2.0 * a)) * d;
  }

  if (c >= 3) col = mix(col, vec3(0.95, 0.65, 0.1), aaf(sdSeg(uv, A, B) - 0.008)); // corde
  if (c >= 4) col = mix(col, vec3(0.9, 0.2, 0.55), aaf(sdSeg(uv, -B, B) - 0.008));  // diamètre via B et O

	if (c >= 4) {                                                    // 5e clic : rayon O→B

	  col = mix(col,vec3(0.9, 0.2, 0.55), aaf(length(uv+ B) - 0.03)); // point B (intersection)
	}

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0)-0.008));       // cercle

  col = mix(col, vec3(0.1), aaf(length(uv - O) - 0.03));                   // centre O
  if (c >= 1) col = mix(col, vec3(0.1, 0.35, 1.0), aaf(length(uv - X) - 0.03));      // x
  if (c >= 2) col = mix(col, vec3(0.62, 0.25, 0.95), aaf(length(uv - OMEGA) - 0.03)); // ω

  fragColor = vec4(col, 1.0);
}
