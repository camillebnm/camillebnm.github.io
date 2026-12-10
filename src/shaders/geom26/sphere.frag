// PEPR/sphere_pj.frag
uniform int u_clickCount;

const float CT = 0.9397, ST = 0.3420;      // inclinaison 20°
const vec3 Z3 = vec3(0.49, 0.283, 0.566);  // z, |z| = 0.8
const float MER_A = 0.631;                 // demi-axe du méridien passant par proj(z)
const int M = 48;

float aaf(float d) { float w = 1.5 * fwidth(d); return 1.0 - smoothstep(-w, w, d); }
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
vec2 proj(vec3 p) { return vec2(p.x, p.z * CT + p.y * ST); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (2.0 * fragCoord - iResolution.xy) / (iResolution.y * .9);
  vec3 col = vec3(1.0);
  int c = u_clickCount;
    vec3 zhat = Z3 / length(Z3);            // ← cette ligne manquait


  // base orthonormée alignée sur l'axe ẑ = Z3 (nord-sud)
  vec3 N = zhat;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), N));
  vec3 d0 = cross(N, right);
  vec3 d = normalize(d0 * CT + N * ST);   // vue inclinée de τ
  vec3 up = - cross(d, right);

vec2 A = vec2(0.0, 1.0);   // sommet du cercle

  col = mix(col, vec3(0.15, 0.15, 0.2), aaf(abs(length(uv) - 1.0) - 0.006));        // cercle
  col = mix(col, vec3(0.5), aaf(abs(length(vec2(uv.x, uv.y / ST)) - 1.0) - 0.004)); // équateur (ellipse profondeur)

  if (c >= 1) {                             // droite 0 → z (l'axe ẑ)
    col = mix(col, vec3(0.1), aaf(sdSeg(uv, vec2(0.0), A) - 0.006));
    col = mix(col, vec3(0.1), aaf(length(uv) - 0.03));
    col = mix(col, vec3(0.1, 0.35, 1.0), aaf(length(uv - A) - 0.035));
  }
  if (c >= 2) {                             // parallèle : centré en proj(Z3), homothétique à l'équateur
    float CP = length(Z3);                  // 0.8
    float r = sqrt(max(1.0 - CP * CP, 0.0));
    float cy = CP * CT;
    float par = abs(length(vec2(uv.x / r, (uv.y - cy) / (r * ST))) - 1.0);
    float front = step(uv.y, cy);           // moitié basse = devant
    col = mix(col, vec3(0.62, 0.25, 0.95),      aaf(par - 0.005)  * front);
    col = mix(col, vec3(0.62, 0.25, 0.95)*0.55, aaf(par - 0.0015) * (1.0 - front));
  }
  if (c >= 3) {                             // méridien : inchangé
    float mer = abs(length(vec2(uv.x / 0.631, uv.y)) - 1.0);
    float front = step(0.0, uv.x);
    col = mix(col, vec3(0.1, 0.6, 0.9),      aaf(mer - 0.005)  * front);
    col = mix(col, vec3(0.1, 0.6, 0.9)*0.55, aaf(mer - 0.0015) * (1.0 - front));
  }

  fragColor = vec4(col, 1.0);
}
