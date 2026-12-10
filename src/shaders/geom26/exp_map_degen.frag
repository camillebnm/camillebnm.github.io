// PEPR/tous_vers_nord.frag
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vColor;

const int K = 8;
const int M = 64;
const vec3 N = vec3(0.0, 1.0, 0.0);    // pôle nord

float aaf(float d) { float w = fwidth(d); return 1.0 - smoothstep(-w, w, d); }

// points quelconques sur la sphère (pas sur le même parallèle)
vec3 pointAt(int k) {
  float fk = float(k);
  float lon = 2.39996 * fk;               // angle d'or
  float lat = 1.2 * sin(1.7 * fk + 0.5);  // latitude quelconque
  return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
}

void main() {
  vec3 pos = normalize(vPosition);
  vec3 n = normalize(vNormal);
  vec3 L = normalize(vec3(0.5, 0.8, 0.6));
vec3 base = mix(vec3(0.65, 0.8, 0.65), vec3(0.2, 0.45, 0.2), pos.y * 0.5 + 0.5);
vec3 col = base * (0.75 + 0.25 * max(dot(n, L), 0.0));

float dPt = 1e5, dTraj = 1e5;
for (int k = 0; k < K; k++) {
  vec3 p = pointAt(k);
  float d = acos(clamp(dot(p, N), -1.0, 1.0));       // |v|
  vec3 u = normalize(N - dot(N, p) * p);             // direction de v
  // SDF exact de l'arc de grand cercle t ∈ [0, d]
  float t = clamp(atan(dot(pos, u), dot(pos, p)), 0.0, d);
  vec3 g = cos(t) * p + sin(t) * u;
  dTraj = min(dTraj, acos(clamp(dot(pos, g), -1.0, 1.0)));
  dPt = min(dPt, length(pos - p) - 0.05);
}
  col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dTraj - 0.008));            // trajectoires vers N
  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(dPt));                      // points
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(length(pos - N) - 0.06));   // pôle N

  gl_FragColor = vec4(col, 1.0);
}
