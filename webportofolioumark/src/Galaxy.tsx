import { useEffect, useRef, useState } from 'react'
import './Galaxy.css'
import { portfolio } from './portfolio'
import { morphProgress } from './transition'
import { introProgress } from './intro'
import type { ParticleTransition } from './transition'


const VERTEX_SHADER = `
attribute vec3 position; attribute float brightness; attribute float size; attribute vec2 textPosition;
attribute vec2 phrasePosition; attribute vec2 scatterPosition; attribute float particleOrder;
uniform float morph; uniform float phraseMix; uniform float scatterMix;
uniform float introActive; uniform float introScale; uniform float pixelRatio;
uniform vec2 resolution; uniform float yaw; uniform float tilt; uniform float zoom; uniform vec2 center;
varying float vBrightness;
void main(){
  float c=cos(yaw),s=sin(yaw);
  vec3 p=vec3(position.x*c-position.z*s,position.y,position.x*s+position.z*c);
  p=vec3(p.x,p.y*cos(tilt)-p.z*sin(tilt),p.y*sin(tilt)+p.z*cos(tilt));
  float perspective=10.0/(10.0+p.z); vec2 q=p.xy*zoom*perspective;
  float a=-0.32; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
  vec2 galaxy=vec2(q.x/resolution.x*resolution.y+center.x,q.y+center.y);
  vec2 textTarget=mix(textPosition,phrasePosition,phraseMix);
  float textVisibility=1.0;
  float scatter=scatterMix;
  if(introActive>0.5){
    float rank=clamp(textPosition.x*0.5+0.5,0.0,1.0);
    float arrival=smoothstep(rank*0.22,0.78+rank*0.22,1.0-scatterMix);
    scatter=1.0-arrival;
    // Each star travels continuously between the two letter layouts.
    float delay=fract(particleOrder*7919.0)*0.22;
    float travel=smoothstep(delay,delay+0.78,phraseMix);
    vec2 drift=vec2(sin(particleOrder*173.0),cos(particleOrder*251.0))*0.065*sin(travel*3.14159265);
    textTarget=(mix(textPosition,phrasePosition,travel)+drift)*introScale;
    // Keep individual stars readable instead of stacking all 115k into solid letters.
    textVisibility*=1.0-step(0.045,particleOrder);
  }
  vec2 word=vec2(textTarget.x,textTarget.y*resolution.x/resolution.y);
  gl_Position=vec4(mix(mix(galaxy,word,morph),scatterPosition,scatter),0.0,1.0);
  float starSize=size*perspective*min(resolution.y/850.0,1.8);
  float titleStrength=introActive*morph*(1.0-scatter);
  gl_PointSize=mix(starSize,(0.9+particleOrder*12.0)*pixelRatio,titleStrength);
  float normalBrightness=mix(mix(brightness,0.055,morph),0.18,scatter);
  vBrightness=mix(normalBrightness,(0.38+brightness*0.45)*textVisibility,titleStrength);

}`

const FRAGMENT_SHADER = `
precision mediump float; varying float vBrightness;
void main(){float r=length(gl_PointCoord-0.5)*2.0;if(r>1.0)discard;float glow=exp(-r*r*4.0);gl_FragColor=vec4(vec3(vBrightness*glow),1.0);}
`

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const result = gl.createShader(type)
  if (!result) throw new Error('WebGL tidak tersedia')
  gl.shaderSource(result, source); gl.compileShader(result)
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(result) ?? 'Shader error')
  return result
}

function galaxyData(count: number) {
  let seed = 431
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
  const normal = () => Math.sqrt(-2 * Math.log(Math.max(0.00001, random()))) * Math.cos(6.28318 * random())
  const data = new Float32Array(count * 5)
  for (let i = 0; i < count; i += 1) {
    const core = i < 30000
    let x: number, y: number, z: number, brightness: number, size: number
    if (core) {
      const radius = Math.pow(random(), 1.65) * 1.2; const theta = random() * Math.PI * 2
      x = Math.cos(theta) * radius; z = Math.sin(theta) * radius; y = normal() * 0.34 * (1 - radius / 1.4)
      brightness = 0.13 + random() * 0.42; size = 1.2 + random() * 2.2
    } else {
      const radius = 0.3 + Math.pow(random(), 0.7) * 4.4; const arm = i % 4
      const angle = arm * Math.PI / 2 + Math.log(radius + 0.4) * 2.7 + (0.07 + 0.13 * radius) * normal() / radius
      x = Math.cos(angle) * radius + normal() * 0.09; z = Math.sin(angle) * radius + normal() * 0.09
      y = normal() * (0.035 + 0.025 * radius); brightness = (0.08 + Math.pow(random(), 3) * 0.83) * (1 - 0.45 * radius / 4.7)
      size = 0.8 + random() * 1.9; if (random() > 0.996) { size = 4.5; brightness = 0.85 }
    }
    data.set([x, y, z, brightness, size], i * 5)
  }
  return data
}

function textTargets(word: string, count: number) {
  const surface = document.createElement('canvas')
  surface.width = 1200; surface.height = 360
  const context = surface.getContext('2d')
  if (!context) return new Float32Array(count * 2)
  context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillStyle = 'white'
  context.font = word === 'TO MY PORTOFOLIO' ? '500 105px Arial' : '500 125px Arial'
  context.letterSpacing = word === 'TO MY PORTOFOLIO' ? '6px' : '12px'
  context.fillText(word, 600, 180, 1080)
  const pixels = context.getImageData(0, 0, 1200, 360).data
  const points: number[] = []
  for (let y = 0; y < 360; y += 2) for (let x = 0; x < 1200; x += 2) {
    if (pixels[(y * 1200 + x) * 4 + 3] > 128) points.push(x, y)
  }
  const targets = new Float32Array(count * 2)
  const length = points.length / 2
  for (let i = 0; i < count; i++) {
    const index = ((i * 7919) % Math.max(1, length)) * 2
    targets[i * 2] = ((points[index] ?? 600) - 600 + Math.sin(i * 12.9898) * .9) / 600 * .95
    targets[i * 2 + 1] = (180 - (points[index + 1] ?? 180) + Math.cos(i * 7.233) * .9) / 600 * .95
  }
  return targets
}

function scatterTargets(count: number) {
  const data = new Float32Array(count * 2)
  let seed = 849
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
  for (let i = 0; i < count; i++) {
    const edge = .78 + random() * 1.1
    const across = (random() - .5) * 2.9
    const side = i % 4
    data[i * 2] = side < 2 ? (side === 0 ? -edge : edge) : across
    data[i * 2 + 1] = side >= 2 ? (side === 2 ? -edge : edge) : across
  }
  return data
}

function GalaxyCanvas({ paused, transition, introPlaying, onIntroEnd }: { paused: boolean; transition: ParticleTransition | null; introPlaying: boolean; onIntroEnd: () => void }) {
  const openingRef = useRef(introPlaying)
  const introEndRef = useRef(onIntroEnd)
  const [openingLabel, setOpeningLabel] = useState(introPlaying ? 'WELCOME' : '')
  useEffect(() => { openingRef.current = introPlaying; introEndRef.current = onIntroEnd }, [introPlaying, onIntroEnd])
  const transitionRef = useRef(transition)
  const uploadWord = useRef<((word: string) => void) | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => { transitionRef.current = transition; if (transition) uploadWord.current?.(transition.label) }, [transition])
  const ref = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const view = useRef({ yaw: 0.4 })
  useEffect(() => { pausedRef.current = paused }, [paused])

  useEffect(() => {
    const canvas = ref.current; const gl = canvas?.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    if (!canvas || !gl) { setUnavailable(true); openingRef.current = false; introEndRef.current(); return }
    const program = gl.createProgram(); if (!program) return
    const vertexShader = shader(gl, gl.VERTEX_SHADER, VERTEX_SHADER); const fragmentShader = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    gl.attachShader(program, vertexShader); gl.attachShader(program, fragmentShader); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const count = 115000; const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, galaxyData(count), gl.STATIC_DRAW)
    for (const [name, size, offset] of [['position', 3, 0], ['brightness', 1, 12], ['size', 1, 16]] as const) {
      const location = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(location); gl.vertexAttribPointer(location, size, gl.FLOAT, false, 20, offset)
    }
    const orderBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, orderBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: count }, (_, i) => i / count), gl.STATIC_DRAW)
    const orderLocation = gl.getAttribLocation(program, 'particleOrder')
    gl.enableVertexAttribArray(orderLocation); gl.vertexAttribPointer(orderLocation, 1, gl.FLOAT, false, 4, 0)
    const textBuffer = gl.createBuffer()
    const textLocation = gl.getAttribLocation(program, 'textPosition')
    gl.bindBuffer(gl.ARRAY_BUFFER, textBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(count * 2), gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(textLocation)
    gl.vertexAttribPointer(textLocation, 2, gl.FLOAT, false, 8, 0)
    uploadWord.current = (word: string) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, textBuffer)
      gl.bufferData(gl.ARRAY_BUFFER, textTargets(word, count), gl.DYNAMIC_DRAW)
    }
    const phraseBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, phraseBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, textTargets('TO MY PORTOFOLIO', count), gl.STATIC_DRAW)
    const phraseLocation = gl.getAttribLocation(program, 'phrasePosition')
    gl.enableVertexAttribArray(phraseLocation); gl.vertexAttribPointer(phraseLocation, 2, gl.FLOAT, false, 8, 0)
    const scatterBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, scatterBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, scatterTargets(count), gl.STATIC_DRAW)
    const scatterLocation = gl.getAttribLocation(program, 'scatterPosition')
    gl.enableVertexAttribArray(scatterLocation); gl.vertexAttribPointer(scatterLocation, 2, gl.FLOAT, false, 8, 0)
    if (openingRef.current) uploadWord.current('WELCOME')
    if (transitionRef.current) uploadWord.current(transitionRef.current.label)
    const uniforms = { introActive: gl.getUniformLocation(program, 'introActive'), introScale: gl.getUniformLocation(program, 'introScale'), pixelRatio: gl.getUniformLocation(program, 'pixelRatio'), phraseMix: gl.getUniformLocation(program, 'phraseMix'), scatterMix: gl.getUniformLocation(program, 'scatterMix'), morph: gl.getUniformLocation(program, 'morph'), resolution: gl.getUniformLocation(program, 'resolution'), yaw: gl.getUniformLocation(program, 'yaw'), tilt: gl.getUniformLocation(program, 'tilt'), zoom: gl.getUniformLocation(program, 'zoom'), center: gl.getUniformLocation(program, 'center') }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0.008, 0.008, 0.008, 1)
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); gl.viewport(0, 0, canvas.width, canvas.height) }
    resize(); window.addEventListener('resize', resize)
    let frameId = 0; let previousTime = 0; let openingElapsed = 0; let lastLabel = 'WELCOME'
    const visibilityChange = () => { previousTime = 0 }
    document.addEventListener('visibilitychange', visibilityChange)
    const frame = (now: number) => {
      const elapsed = previousTime ? Math.max(0, now - previousTime) : 0
      const delta = Math.min(elapsed / 1000, .05)
      previousTime = now
      if (openingRef.current && !document.hidden) openingElapsed += elapsed
      const opening = openingRef.current ? introProgress(openingElapsed) : null
      if (opening && opening.label !== lastLabel) { lastLabel = opening.label; setOpeningLabel(opening.label) }
      if (opening?.complete) { openingRef.current = false; introEndRef.current() }
      if (!pausedRef.current && !opening && !transitionRef.current) view.current.yaw += delta * .035
      const mobile = window.innerWidth <= 700
      gl.clear(gl.COLOR_BUFFER_BIT)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      gl.uniform1f(uniforms.pixelRatio, dpr)
      gl.uniform1f(uniforms.introActive, opening ? 1 : 0)
      gl.uniform1f(uniforms.introScale, Math.min(1, 720 / Math.max(canvas.clientWidth, 1), canvas.clientHeight / 360))
      gl.uniform1f(uniforms.morph, opening ? opening.morph : transitionRef.current ? morphProgress(now - transitionRef.current.startedAt) : 0)
      gl.uniform1f(uniforms.phraseMix, opening?.phrase ?? 0)
      gl.uniform1f(uniforms.scatterMix, opening?.scatter ?? 0)
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height)
      gl.uniform1f(uniforms.yaw, view.current.yaw); gl.uniform1f(uniforms.tilt, 0.45)
      // Scale the mobile galaxy by screen width so tall phones keep the same composition.
      const mobileZoom = Math.min(.24, .32 * canvas.clientWidth / Math.max(canvas.clientHeight, 1))
      gl.uniform1f(uniforms.zoom, mobile ? mobileZoom : .50)
      gl.uniform2f(uniforms.center, mobile ? 0 : .4, mobile ? -.32 : .015)
      gl.drawArrays(gl.POINTS, 0, count)
      frameId = requestAnimationFrame(frame)
    }
    frameId = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(frameId); document.removeEventListener('visibilitychange', visibilityChange); window.removeEventListener('resize', resize); uploadWord.current = null; gl.deleteBuffer(orderBuffer); gl.deleteBuffer(textBuffer); gl.deleteBuffer(phraseBuffer); gl.deleteBuffer(scatterBuffer); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertexShader); gl.deleteShader(fragmentShader) }
  }, [])
  return <>{introPlaying && <span className="sr-only" role="status" aria-live="polite">{openingLabel}</span>}{unavailable && <p className="webgl-fallback">{transition ? transition.label : 'Galaksi 3D tidak didukung di perangkat ini. Semua menu tetap bisa dibuka.'}</p>}<canvas ref={ref} aria-hidden="true" /></>
}

function Galaxy({ home, transition, onHome, introPlaying, onIntroEnd }: { home: boolean; transition: ParticleTransition | null; onHome: () => void; introPlaying: boolean; onIntroEnd: () => void }) {
  const [paused, setPaused] = useState(false)
  return <div className={`galaxy-page persistent-galaxy ${home ? 'is-home' : 'is-background'} ${transition || introPlaying ? 'is-morphing' : ''}`}>
    <GalaxyCanvas paused={paused} transition={transition} introPlaying={introPlaying} onIntroEnd={onIntroEnd} />
    <div className="galaxy-home-ui" inert={!home || !!transition || introPlaying} aria-hidden={!home || !!transition || introPlaying}>
    <header><button type="button" className="brand" onClick={onHome} aria-label="Umark, Home"><span className="mark">✳</span> {portfolio.name.toLowerCase()}</button><span className="edition">PERSONAL PORTFOLIO</span><button type="button" className="text-button galaxy-pause" aria-label={paused ? 'Lanjutkan rotasi' : 'Jeda rotasi'} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? '▷ Lanjutkan' : 'Ⅱ Jeda'}</button></header>
    <section id={home ? 'main' : undefined} tabIndex={-1} className="intro"><p className="eyebrow">HELLO! SAYA {portfolio.name.toUpperCase()}.</p><h1>Ruang<br />tanpa batas.</h1><p className="description">Di antara cahaya dan kegelapan,<br />selalu ada sesuatu untuk ditemukan.</p></section>
    </div>
  </div>
}

export default Galaxy
