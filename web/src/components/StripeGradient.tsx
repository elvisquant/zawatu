import { useEffect, useRef } from 'react'

/** Gradient colours drawn from the reference palette: sage greens with the orange accent. */
const COLORS = ['#76885b', '#a9c47f', '#ffb27a', '#e9efd9']

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

/* Flowing colour fields from 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT). */
const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2(uv.x * (u_res.x / u_res.y), uv.y);
  float t = u_time;
  p.y += 0.12 * sin(p.x * 1.4 + t * 0.22);
  float n1 = snoise(vec3(p.x * 0.55 + t * 0.045, p.y * 1.35, t * 0.06));
  float n2 = snoise(vec3(p.x * 0.8 - t * 0.035, p.y * 1.8 + 3.0, t * 0.05 + 7.0));
  float n3 = snoise(vec3(p.x * 0.42 + 11.0, p.y * 1.1 - t * 0.03, t * 0.07 + 13.0));
  vec3 col = u_c0;
  col = mix(col, u_c1, smoothstep(-0.3, 0.55, n1));
  col = mix(col, u_c2, smoothstep(0.1, 0.8, n2) * 0.85);
  col = mix(col, u_c3, smoothstep(0.15, 0.9, n3) * 0.75);
  gl_FragColor = vec4(col, 1.0);
}
`

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

/**
 * Stripe-style animated gradient. Renders at half resolution (the field is
 * smooth), pauses off-screen and in hidden tabs, and draws a single still
 * frame for visitors who prefer reduced motion. Without WebGL the CSS
 * gradient on the parent element remains.
 */
export function StripeGradient({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'u_res')
    const uTime = gl.getUniformLocation(program, 'u_time')
    COLORS.forEach((hex, i) => gl.uniform3fv(gl.getUniformLocation(program, `u_c${i}`), toRgb(hex)))

    const resize = () => {
      const scale = 0.5
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(uRes, width, height)
    }

    const start = performance.now()
    const draw = (now: number) => {
      gl.uniform1f(uTime, 24 + (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let frame = 0
    let running = false
    const loop = (now: number) => {
      draw(now)
      frame = requestAnimationFrame(loop)
    }
    const play = () => {
      if (!running) {
        running = true
        frame = requestAnimationFrame(loop)
      }
    }
    const pause = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    resize()
    draw(start)
    canvas.classList.add('is-ready')

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (!running) draw(performance.now())
    })
    resizeObserver.observe(canvas)

    let visible = true
    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible && !reduced && !document.hidden) play()
      else pause()
    })
    intersection.observe(canvas)
    const onVisibility = () => (document.hidden || !visible || reduced ? pause() : play())
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      pause()
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      // Release the GPU context only once the canvas has really left the page
      // (React's development double-mount keeps it attached and reuses it).
      queueMicrotask(() => {
        if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
