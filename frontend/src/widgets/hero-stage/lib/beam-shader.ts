/**
 * Sunlight through window blinds into a dusty, dark room. Everything is
 * measured in angle and distance from the light source, so the shafts in the
 * air and the patch they draw on the back wall always agree.
 */
export const vertexShader = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

export const fragmentShader = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;   // 0..1, eased
uniform float uFade;     // 1 in view, towards 0 as the stage scrolls away
uniform vec3 uLight;
uniform vec3 uWarm;
uniform vec3 uBase;

const float PI = 3.14159265;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

// Dust motes drifting on slow currents; returns brightness.
float dust(vec2 p, float scale, float t, float seed) {
  vec2 g = p * scale;
  vec2 id = floor(g);
  float total = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 cell = id + vec2(float(x), float(y));
      float r1 = hash(cell + seed);
      float r2 = hash(cell + seed + 7.1);
      float r3 = hash(cell + seed + 3.7);
      if (r3 > 0.55) continue;
      vec2 drift = vec2(sin(t * (0.08 + 0.1 * r1) + r2 * 6.283), cos(t * (0.06 + 0.09 * r2) + r1 * 6.283)) * 0.38;
      vec2 pos = cell + 0.5 + drift + vec2(0.0, -fract(t * 0.004 * (1.0 + r1)) * 0.0);
      float d = length(g - pos);
      float size = mix(0.035, 0.11, r2 * r2);
      float twinkle = 0.55 + 0.45 * sin(t * (0.6 + r1) + r3 * 40.0);
      total += smoothstep(size, 0.0, d) * twinkle;
    }
  }
  return total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;
  vec2 pointer = uPointer - 0.5;

  // The sun sits up and to the left, outside the frame, and sways with the pointer.
  vec2 source = vec2(-0.35 * aspect + pointer.x * 0.18, 1.55 + pointer.y * 0.12);
  vec2 d = p - source;
  float dist = length(d);
  float angle = atan(d.y, d.x);

  // The light lands on the back wall around this point, whatever the stage's shape.
  // Portrait stages lift the patch above the name.
  vec2 target = vec2(aspect * 0.74, mix(0.66, 0.34, smoothstep(0.6, 1.4, aspect)));
  vec2 toTarget = target - source;
  float wallDepth = 0.5;
  float wallStart = length(toTarget) - wallDepth * 0.5;

  // The window, as a range of angles seen from the sun.
  float center = atan(toTarget.y, toTarget.x) + pointer.x * 0.05;
  float halfWidth = 0.15;
  float a = (angle - center) / halfWidth;           // -1..1 across the window
  float soft = 0.05 + dist * 0.06;                   // penumbra grows with distance
  float window = smoothstep(1.0 + soft, 1.0 - soft, abs(a));

  // Blinds: slats across the window, softening with distance.
  float slats = 0.5 + 0.5 * cos(a * PI * 6.5);
  slats = smoothstep(0.18 - soft, 0.62 + soft, slats);

  // Where the light lands on the back wall.
  float onWall = smoothstep(wallStart - 0.06, wallStart + 0.04, dist) * smoothstep(wallStart + wallDepth + 0.08, wallStart + wallDepth - 0.04, dist);
  float mullion = 1.0 - 0.75 * smoothstep(0.022, 0.0, abs(dist - (wallStart + wallDepth * 0.5)));

  // Light breathes as clouds pass.
  float clouds = 0.82 + 0.18 * fbm(vec2(t * 0.035, 3.1));

  // Haze the shafts travel through.
  vec2 hazeP = p * vec2(2.2, 3.0) + vec2(t * 0.02, -t * 0.012);
  float haze = fbm(hazeP + fbm(hazeP * 0.7 + t * 0.01));
  float shafts = window * mix(0.32, 1.0, slats) * (0.35 + 0.9 * haze) * smoothstep(0.35, 1.6, dist) * (1.0 - onWall);
  shafts *= exp(-max(dist - wallStart * 0.6, 0.0) * 0.9);

  float patch = window * slats * mullion * onWall;

  // Light bouncing back off the lit wall fills the room a little.
  float bounce = exp(-pow(length(p - target) * 1.6, 2.0)) * 0.22;

  float motes = dust(p + pointer * 0.02, 22.0, t, 1.3) + 0.6 * dust(p + pointer * 0.05, 11.0, t * 0.8, 9.2);
  float moteLight = motes * (window * 0.9 + 0.06) * (0.25 + slats);

  float intensity = (shafts * 0.55 + patch * 1.25 + moteLight * 0.9) * clouds;
  // Thin light reads warm and golden; only the brightest patch turns pale.
  vec3 light = mix(uWarm, uLight, smoothstep(0.35, 1.4, intensity));
  vec3 col = uBase + light * intensity * 1.1 + uWarm * bounce * clouds * 0.32;

  // Floor shadow and vignette.
  float vignette = smoothstep(1.35, 0.2, length((uv - vec2(0.55, 0.55)) * vec2(1.1, 1.3)));
  col *= mix(0.55, 1.0, vignette);
  col *= mix(0.25, 1.0, uFade);

  col = 1.0 - exp(-col * vec3(1.3, 1.22, 1.1));
  col += (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.028;
  gl_FragColor = vec4(col, 1.0);
}
`;
