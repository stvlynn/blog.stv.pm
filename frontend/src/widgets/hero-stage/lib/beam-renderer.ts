import { prefersReducedMotion } from '@shared/lib';
import { fragmentShader, vertexShader } from './beam-shader';

const RENDER_SCALE = 0.6;
const POINTER_EASE = 0.045;

type Color = [number, number, number];

/** Reads an `hsl()`/`rgb()` CSS color into linear-ish 0..1 RGB. */
function cssColor(element: HTMLElement, name: string): Color {
  const probe = document.createElement('span');
  probe.style.color = `var(${name})`;
  element.append(probe);
  const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g)!.map(Number);
  probe.remove();
  return [r / 255, g / 255, b / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader compile failed');
  return shader;
}

export interface BeamState {
  /** The light source in CSS pixels relative to the stage, for casting shadows. */
  onSource?: (x: number, y: number) => void;
}

/** Starts rendering into `canvas`; returns a function that stops it. */
export function startBeam(canvas: HTMLCanvasElement, stage: HTMLElement, state: BeamState = {}): () => void {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) {
    stage.dataset.beam = 'unsupported';
    return () => {};
  }

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'program link failed');
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    resolution: uniform('uResolution'),
    time: uniform('uTime'),
    pointer: uniform('uPointer'),
    fade: uniform('uFade'),
    light: uniform('uLight'),
    warm: uniform('uWarm'),
    base: uniform('uBase'),
  };
  gl.uniform3fv(u.light, cssColor(stage, '--beam-light'));
  gl.uniform3fv(u.warm, cssColor(stage, '--beam-warm'));
  gl.uniform3fv(u.base, cssColor(stage, '--substrate'));

  const target = { x: 0.5, y: 0.5 };
  const pointer = { x: 0.5, y: 0.5 };
  let fade = 1;
  let visible = true;
  let frame = 0;
  const reduced = prefersReducedMotion();
  const start = performance.now() - 40_000;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 2) * RENDER_SCALE;
    canvas.width = Math.round(stage.clientWidth * ratio);
    canvas.height = Math.round(stage.clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.resolution, canvas.width, canvas.height);
  };

  const reportSource = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const aspect = w / h;
    const px = pointer.x - 0.5;
    const py = pointer.y - 0.5;
    const sx = (-0.35 * aspect + px * 0.18) / aspect;
    const sy = 1.55 + py * 0.12;
    state.onSource?.(sx * w, (1 - sy) * h);
  };

  const draw = (now: number) => {
    pointer.x += (target.x - pointer.x) * (reduced ? 1 : POINTER_EASE);
    pointer.y += (target.y - pointer.y) * (reduced ? 1 : POINTER_EASE);
    gl.uniform1f(u.time, reduced ? 40 : (now - start) / 1000);
    gl.uniform2f(u.pointer, pointer.x, pointer.y);
    gl.uniform1f(u.fade, fade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    reportSource();
  };

  const loop = (now: number) => {
    draw(now);
    frame = visible && !reduced ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (!frame && visible) frame = requestAnimationFrame(loop);
  };

  const onPointer = (event: PointerEvent) => {
    const rect = stage.getBoundingClientRect();
    target.x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    target.y = Math.min(Math.max(1 - (event.clientY - rect.top) / rect.height, 0), 1);
    if (reduced) draw(performance.now());
  };
  const onScroll = () => {
    const rect = stage.getBoundingClientRect();
    fade = Math.min(Math.max(1 + rect.top / rect.height, 0), 1);
    if (reduced) draw(performance.now());
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    draw(performance.now());
  });
  resizeObserver.observe(stage);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && document.visibilityState === 'visible';
    wake();
  });
  visibility.observe(stage);
  const onVisibility = () => {
    visible = document.visibilityState === 'visible';
    wake();
  };

  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  resize();
  onScroll();
  wake();
  stage.dataset.beam = 'ready';

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibility.disconnect();
    removeEventListener('pointermove', onPointer);
    removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibility);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
