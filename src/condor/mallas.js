import * as THREE from 'three'

// liviano: versión para celulares, con unas diez veces menos geometría y sin descartar píxeles

const instanciado = (cuantos, n) => {
  const a = new THREE.InstancedBufferAttribute(new Float32Array(cuantos * n), n)
  a.setUsage(THREE.DynamicDrawUsage)
  return a
}
const fijo = (lista, n) => new THREE.InstancedBufferAttribute(new Float32Array(lista), n)
const lineal = (rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace).toArray()

function armar(geo, material, inyectar) {
  const malla = new THREE.Mesh(geo, inyectar(material, false))
  malla.customDepthMaterial = inyectar(
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), true)
  malla.castShadow = malla.receiveShadow = true
  malla.frustumCulled = false
  return malla
}

/* ── Huesos ── */
export function crearMallaHuesos(huesos, liviano) {
  const RADIAL = liviano ? 22 : 28
  const CAP = liviano ? 6 : 8
  const LARGO = liviano ? 10 : 18
  const perfil = [] // (t a lo largo, avance de la tapa, radio)
  for (let i = 0; i <= CAP; i++) {
    const g = (i / CAP) * Math.PI * 0.5
    perfil.push([0, -Math.cos(g), Math.sin(g)])
  }
  for (let i = 1; i < LARGO; i++) perfil.push([i / LARGO, 0, 1])
  for (let i = CAP; i >= 0; i--) {
    const g = (i / CAP) * Math.PI * 0.5
    perfil.push([1, Math.cos(g), Math.sin(g)])
  }
  const pos = []
  const ang = []
  const idx = []
  perfil.forEach((f, i) => {
    for (let j = 0; j <= RADIAL; j++) {
      const g = (j / RADIAL) * Math.PI * 2
      pos.push(...f)
      ang.push(Math.cos(g), Math.sin(g))
      if (i < perfil.length - 1 && j < RADIAL) {
        const a = i * (RADIAL + 1) + j
        const b = a + RADIAL + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  })
  const geo = new THREE.InstancedBufferGeometry()
  geo.instanceCount = huesos.length
  geo.setIndex(idx)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3))
  geo.setAttribute('aAng', new THREE.Float32BufferAttribute(ang, 2))
  const n = huesos.length
  const attr = { iA: instanciado(n, 4), iB: instanciado(n, 4), iUp: instanciado(n, 3), iForma: instanciado(n, 4) }
  for (const [nombre, a] of Object.entries(attr)) geo.setAttribute(nombre, a)
  geo.setAttribute('iColor', fijo(huesos.flatMap((h) => lineal(h.color)), 3))

  const cabecera = /* glsl */ `
    attribute vec2 aAng;
    attribute vec4 iA, iB, iForma;
    attribute vec3 iUp, iColor;
    varying vec3 vTinte;
    varying float vMezcla;
    vec3 huesoPos, huesoNor;
    void armarHueso() {
      float t = position.x, cap = position.y, rad = position.z;
      vec3 d = iB.xyz - iA.xyz;
      float len = length(d);
      vec3 dir = len > 1e-4 ? d / len : vec3(0.0, 0.0, 1.0);
      vec3 lado = cross(dir, iUp);
      lado = length(lado) > 1e-3 ? normalize(lado) : normalize(cross(dir, vec3(0.31, 0.2, 0.9)));
      vec3 n = cross(lado, dir);
      float s = sin(3.14159265 * t);
      float r = mix(iA.w, iB.w, t) * (1.0 - iForma.x * s * s);
      float dr = (iB.w - iA.w) * (1.0 - iForma.x * s * s)
               - mix(iA.w, iB.w, t) * iForma.x * 3.14159265 * sin(6.2831853 * t);
      float chato = iForma.y;
      huesoPos = iA.xyz + d * t + dir * cap * r
        + (lado * aAng.x + n * aAng.y * chato) * rad * r
        + n * iForma.z * t * t * len;
      float pend = cap == 0.0 ? -dr / max(len, 0.05) : cap;
      huesoNor = normalize((lado * aAng.x + n * aAng.y / chato) * rad + dir * pend);
    }
  `
  const inyectar = (material) => {
    material.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\n${cabecera}`)
        .replace('void main() {', 'void main() {\narmarHueso(); vTinte = iColor; vMezcla = iForma.w;')
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = huesoNor;')
        .replace('#include <begin_vertex>', 'vec3 transformed = huesoPos;')
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTinte;\nvarying float vMezcla;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vTinte, vMezcla);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.6, vMezcla);')
    }
    return material
  }
  const material = new THREE.MeshStandardMaterial({ color: '#ed492f', roughness: 0.42, side: THREE.DoubleSide })
  return { malla: armar(geo, material, inyectar), attr }
}

/* ── Plumas ── */
export function crearMallaPlumas(plumas, liviano) {
  const LARGO = liviano ? 6 : 16
  const ANCHO = liviano ? 2 : 6
  const pos = []
  const idx = []
  for (let i = 0; i <= LARGO; i++) {
    for (let j = 0; j <= ANCHO; j++) {
      pos.push((j / ANCHO) * 2 - 1, 1 - Math.pow(1 - i / LARGO, 1.9), 0) // más cortes cerca de la punta
      if (i < LARGO && j < ANCHO) {
        const a = i * (ANCHO + 1) + j
        const b = a + ANCHO + 1
        idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
    }
  }
  const geo = new THREE.InstancedBufferGeometry()
  geo.instanceCount = plumas.length
  geo.setIndex(idx)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3))
  const n = plumas.length
  const attr = { iRaiz: instanciado(n, 4), iDir: instanciado(n, 4), iUp: instanciado(n, 3) }
  for (const [nombre, a] of Object.entries(attr)) geo.setAttribute(nombre, a)
  geo.setAttribute('iForma', fijo(plumas.flatMap((p) => [p.curva, p.comba, p.asim * (p.lado || 1), p.dedo]), 4))
  geo.setAttribute('iTipo', fijo(plumas.flatMap((p, i) => [p.dibujo, p.lado || 1, (i * 0.618) % 1, p.largo]), 4))
  geo.setAttribute('iColor', fijo(plumas.flatMap((p) => lineal(p.color)), 3))

  // iRaiz.w = largo, iDir.w = ancho (ambos ya escalados)
  const cabecera = /* glsl */ `
    attribute vec4 iRaiz, iDir, iForma, iTipo;
    attribute vec3 iUp, iColor;
    varying vec2 vUV;
    varying vec4 vTipo;
    varying vec3 vTinte;
    vec3 plumaPos, plumaNor;
    void armarPluma() {
      float u = position.x, t = position.y;
      vec3 d = iDir.xyz;
      vec3 lado = normalize(cross(d, iUp));
      vec3 n = cross(lado, d);
      // Contorno: cañón fino, vexilo ancho y punta redondeada
      float punta = sqrt(max(0.0, 1.0 - pow(max(0.0, (t - 0.8) / 0.2), 2.0)));
      float w = mix(0.16, 1.0, smoothstep(0.0, 0.22, t)) * punta;
      // Escotadura de las primarias: el "dedo" se angosta a partir de la mitad
      w *= 1.0 - iForma.w * 0.5 * smoothstep(0.36, 0.52, t);
      float x = u * w * iDir.w * (1.0 + iForma.z * sign(u));
      float alto = -iForma.y * u * u * w * iDir.w * 0.6 + iForma.x * iRaiz.w * t * t;
      plumaPos = iRaiz.xyz + d * iRaiz.w * t + lado * x + n * alto;
      plumaNor = normalize(n + lado * iForma.y * 1.2 * u - d * 2.0 * iForma.x * t);
      vUV = vec2(u, t);
      vTipo = iTipo;
      vTinte = iColor;
    }
  `
  const comun = /* glsl */ `
    varying vec2 vUV;
    varying vec4 vTipo;
    varying vec3 vTinte;
    float azar(float x) { return fract(sin(x * 91.7 + vTipo.z * 47.3) * 4375.5); }
    float barba() { return vUV.y * vTipo.w - abs(vUV.x) * 0.1; }
    // Barbas despegadas en el borde: rompen el contorno perfecto
    void deshilachar() {
      float b = barba() * (vTipo.x > 2.5 ? 60.0 : 22.0);
      float corte = vTipo.x > 2.5 ? 0.6 : 0.13;
      if (abs(vUV.x) > 1.0 - corte * azar(floor(b)) * azar(floor(b * 0.23) + 9.0)) discard;
    }
  `
  const pintar = /* glsl */ `
    ${liviano ? '' : 'deshilachar();'}
    float u = vUV.x, t = vUV.y;
    vec3 col = vTinte;
    const vec3 claro = vec3(0.56, 0.55, 0.53);
    float externa = smoothstep(-0.12, 0.12, u * vTipo.y);
    if (vTipo.x > 0.5 && vTipo.x < 1.5) {
      float m = smoothstep(0.2, 0.36, t) * (1.0 - smoothstep(0.93, 0.965, t));
      col = mix(col, claro * mix(0.42, 1.0, externa) * (0.88 + 0.24 * vTipo.z), m);
    } else if (vTipo.x > 1.5 && vTipo.x < 2.5) {
      col = mix(col, claro, smoothstep(0.42, 0.62, t + 0.16 * (vTipo.z - 0.5)));
    }
    // Barbas finas; se desvanecen antes de generar moiré
    ${liviano ? '' : `float fase = barba() * 210.0;
    float nitidez = 1.0 - smoothstep(0.6, 2.4, fwidth(fase));
    col *= 1.0 + 0.16 * sin(fase) * nitidez;`}
    col *= 0.9 + 0.2 * azar(floor(barba() * 14.0));
    // Raquis
    float raquis = 1.0 - smoothstep(0.03, 0.09, abs(u));
    if (vTipo.x < 2.5) col = mix(col, col * 0.45 + 0.03, raquis * 0.75);
    col *= mix(0.55, 1.0, smoothstep(0.0, 0.3, t)); // sombra de contacto en la base
    diffuseColor.rgb = col;
  `
  const inyectar = (material, profundidad) => {
    material.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\n${cabecera}`)
        .replace('void main() {', 'void main() {\narmarPluma();')
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = plumaNor;')
        .replace('#include <begin_vertex>', 'vec3 transformed = plumaPos;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${comun}`)
      s.fragmentShader = profundidad
        ? s.fragmentShader.replace('#include <map_fragment>', 'deshilachar();')
        : s.fragmentShader.replace('#include <color_fragment>', pintar)
    }
    return material
  }
  const material = new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide })
  return { malla: armar(geo, material, inyectar), attr }
}
