// PEPR/grad_convexe.frag
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vColor;

const int K = 5;    // points q_i définissant le convexe
const int NP = 8;   // points de départ

float aaf(float d) { float w = fwidth(d); return 1.0 - smoothstep(-w, w, d); }

vec3 qAt(int k) {
  float lon = 6.28318 * float(k) / float(K);
  float lat = 0.7 * sin(2.1 * float(k)) + 0.2;
  return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
}

// points de départ quelconques (comme le 1er shader)
vec3 pointAt(int k) {
  float fk = float(k);
  float lon = 2.39996 * fk;
  float lat = 1.2 * sin(1.7 * fk + 0.5);
  return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
}

// f(x) = sum_i acos(x.q_i)  =>  grad f(x) = sum_i ((x.q_i)x - q_i) / sqrt(1-(x.q_i)^2)
vec3 gradF(vec3 x) {
  vec3 g = vec3(0.0);
  for (int i = 0; i < K; i++) {
    vec3 q = qAt(i);
    float c = clamp(dot(x, q), -1.0, 1.0);
    g += (c * x - q) / max(sqrt(1.0 - c * c), 1e-4);
  }
  return g;
}

void main() {
  vec3 pos = normalize(vPosition);
  vec3 n = normalize(vNormal);
  vec3 L = normalize(vec3(0.5, 0.8, 0.6));
  vec3 base = mix(vec3(0.65, 0.8, 0.65), vec3(0.2, 0.45, 0.2), pos.y * 0.5 + 0.5);
  vec3 col = base * (0.75 + 0.25 * max(dot(n, L), 0.0));

  float dPt = 1e5, dTraj = 1e5, dArr = 1e5;
  for (int k = 0; k < NP; k++) {
    vec3 p = pointAt(k);
    vec3 g = gradF(p);
    vec3 v = length(g) > 1e-4 ? g / length(g) : vec3(0.0, 1.0, 0.0); // direction du gradient
    // trajectoire image : SDF exact de l'arc t ∈ [0,1] selon v
    float t = clamp(atan(dot(pos, v), dot(pos, p)), 0.0, 1.0);
    vec3 gc = cos(t) * p + sin(t) * v;
    dTraj = min(dTraj, acos(clamp(dot(pos, gc), -1.0, 1.0)));
    dPt  = min(dPt,  length(pos - p) - 0.05);
    dArr = min(dArr, length(pos - (cos(1.0) * p + sin(1.0) * v)) - 0.05);
  }
  col = mix(col, vec3(1.0, 0.6, 0.1), aaf(dTraj - 0.008));   // trajectoires (orange)
  col = mix(col, vec3(0.1, 0.35, 1.0), aaf(dPt));             // points départ (bleu)
  col = mix(col, vec3(0.62, 0.25, 0.95), aaf(dArr));            // images à t=1 (vert)

  gl_FragColor = vec4(col, 1.0);
}
