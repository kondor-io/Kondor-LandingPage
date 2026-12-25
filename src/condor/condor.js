/**
 * Geometría de la K y del cóndor andino.
 *
 * huesos: cápsulas deformables. Forman la K y, después, el cuerpo, los brazos y
 *         la cabeza. Cada uno conoce su lugar en ambas figuras.
 * plumas: láminas con raquis, curvatura y barbas. Brotan de los huesos.
 *
 * Espacio del ave: x = envergadura, y = arriba, z = adelante. 1 unidad ≈ 25 cm.
 */
import { Vector3 as V } from 'three'

const hex = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
const NEGRO = hex(0x1a1b20)
const PARDO = hex(0x201e1e)
const BLANCO = hex(0xf0efeb)
const PIEL = hex(0x7d4a42)
const PIEL_OSCURA = hex(0x4a3431)
const MARFIL = hex(0xe3d8bd)

const v = (x, y, z = 0) => new V(x, y, z)
const lerp = (a, b, t) => a + (b - a) * t
// Azar repetible: el cóndor es el mismo en cada visita
let semilla = 7
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647)
const ruido = (n) => (azar() - 0.5) * 2 * n

/* Los seis nodos del logo, medidos sobre kondorLogo.PNG (radio = 0.5). */
const N = {
  arriba: v(-1, 0.98), medio: v(-1, 0), abajo: v(-1, -0.98),
  centro: v(0, 0), alaA: v(0.99, 0.98), alaB: v(0.99, -0.98),
}
const nodo = (p) => ({ a: p, b: p, ra: 0.5, rb: 0.5, cuello: 0 })
const TRAZO = {
  arriba: nodo(N.arriba), medio: nodo(N.medio), abajo: nodo(N.abajo),
  centro: nodo(N.centro), alaA: nodo(N.alaA), alaB: nodo(N.alaB),
  codo: { a: v(0.3, 0.2), b: v(0.3, -0.2), ra: 0.27, rb: 0.27, cuello: 0.08 },
  tallo1: { a: N.arriba, b: N.medio, ra: 0.42, rb: 0.42, cuello: 0.68 },
  tallo2: { a: N.medio, b: N.abajo, ra: 0.42, rb: 0.42, cuello: 0.68 },
  brazoA: { a: N.centro, b: N.alaA, ra: 0.5, rb: 0.5, cuello: 0.42 },
  brazoB: { a: N.centro, b: N.alaB, ra: 0.5, rb: 0.5, cuello: 0.42 },
}

const HOMBRO = v(0.42, 0.16, 0.5)
const CODO = v(1.6, 0.16, 0.24)
const MUNECA = v(3.1, 0.16, 0.66)
const MANO = v(3.85, 0.16, 0.6)
export const PIVOTES = [HOMBRO, CODO, MUNECA]

export function crearHuesos() {
  const huesos = []
  const poner = (h) => huesos.push({ cuello: 0, chato: 1, curva: 0, lado: 0, tramo: 0, color: NEGRO, ...h })

  // Con la K girada 90° el tallo queda abajo y los brazos arriba: el tallo da
  // el lomo y la cola; el centro, el pecho y la cabeza; los brazos, las alas.
  poner({ k: TRAZO.medio, a: v(0, 0, 0.62), b: v(0, 0.02, -1.3), ra: 0.42, rb: 0.12, cuello: -0.25, chato: 0.82 })
  poner({ k: TRAZO.centro, a: v(0, -0.02, 0.25), b: v(0, 0.06, 1.0), ra: 0.48, rb: 0.22, chato: 0.85 })
  for (const k of [TRAZO.arriba, TRAZO.tallo1, TRAZO.tallo2, TRAZO.abajo]) {
    poner({ k, a: v(0, 0, -0.7), b: v(0, 0, -1.25), ra: 0.22, rb: 0.1, chato: 0.6 })
  }

  // Cabeza pelada, apenas girada para que se lea el perfil
  const giro = 0.62
  const cabeza = (x, y, z) =>
    v(x * Math.cos(giro) + z * Math.sin(giro), 0.12 + y, 1.27 - x * Math.sin(giro) + z * Math.cos(giro))
  const c = (h) => poner({ k: TRAZO.codo, ...h })
  c({ a: v(0, 0.06, 0.9), b: cabeza(0, 0, -0.02), ra: 0.2, rb: 0.155, color: PIEL })
  c({ a: cabeza(0, 0.01, -0.03), b: cabeza(0, 0, 0.17), ra: 0.165, rb: 0.115, color: PIEL })
  c({ a: cabeza(0, -0.005, 0.2), b: cabeza(0, 0.005, 0.36), ra: 0.098, rb: 0.08, color: PIEL_OSCURA })
  c({ a: cabeza(0, 0.005, 0.35), b: cabeza(0, -0.03, 0.52), ra: 0.082, rb: 0.052, color: MARFIL })
  c({ a: cabeza(0, -0.02, 0.51), b: cabeza(0, -0.15, 0.555), ra: 0.052, rb: 0.012, color: MARFIL }) // gancho
  c({ a: cabeza(0, -0.07, 0.2), b: cabeza(0, -0.075, 0.43), ra: 0.06, rb: 0.03, color: MARFIL })
  c({ a: cabeza(0, 0.14, 0.05), b: cabeza(0, 0.12, 0.3), ra: 0.075, rb: 0.05, color: PIEL_OSCURA, cuello: -0.2 }) // cresta
  for (const s of [1, -1]) {
    const ojo = cabeza(s * 0.125, 0.045, 0.11)
    c({ a: ojo, b: ojo, ra: 0.032, rb: 0.032, color: hex(0x120c0a) })
  }

  for (const lado of [1, -1]) {
    const brazo = lado > 0 ? TRAZO.brazoA : TRAZO.brazoB
    const punta = lado > 0 ? TRAZO.alaA : TRAZO.alaB
    poner({ lado, k: brazo, a: HOMBRO, b: CODO, ra: 0.2, rb: 0.13, chato: 0.6, tramo: 0 })
    poner({ lado, k: brazo, a: CODO, b: MUNECA, ra: 0.13, rb: 0.1, chato: 0.6, tramo: 1 })
    poner({ lado, k: punta, a: MUNECA, b: MANO, ra: 0.1, rb: 0.04, chato: 0.6, tramo: 2 })
  }
  return huesos
}

/* dibujo: 0 lisa · 1 secundaria blanca · 2 cobertora con punta blanca · 3 plumón */
export function crearPlumas() {
  const plumas = []
  const poner = (p) => {
    p.dir.normalize()
    const tono = 1 + ruido(0.14)
    plumas.push({
      lado: 0, tramo: 0, curva: 0, comba: 0.35, asim: 0, dedo: 0, dibujo: 0, demora: 0, ...p,
      color: (p.color || (azar() > 0.6 ? PARDO : NEGRO)).map((x) => x * tono),
    })
  }

  // ── Alas ──
  for (const lado of [1, -1]) {
    const origenK = (x) => N.centro.clone().lerp(lado > 0 ? N.alaA : N.alaB, Math.min(1, x / 3.85))
    const enBrazo = (t) => {
      // t recorre hombro -> codo -> muñeca
      const corte = 0.44
      return t < corte
        ? { p: HOMBRO.clone().lerp(CODO, t / corte), tramo: 0 }
        : { p: CODO.clone().lerp(MUNECA, (t - corte) / (1 - corte)), tramo: 1 }
    }
    const pluma = (raiz, h) => {
      const s = raiz.x / 3.85
      // Imbricación: cada pluma apoya un borde sobre la vecina
      const arriba = (h.arriba || v(0, 1, 0)).clone().add(v(-0.13, 0, 0))
      poner({ lado, k: origenK(raiz.x), demora: s, ...h, raiz, arriba })
    }

    // Secundarias: el gran paño blanco del adulto
    for (let i = 0; i < 24; i++) {
      const t = i / 23
      const { p, tramo } = enBrazo(t)
      const g = lerp(-0.06, 0.2, t * t) + ruido(0.012)
      const largo = lerp(1.72, 2.08, Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5)) + ruido(0.025)
      pluma(p.add(v(0, -0.03, -0.02)), {
        tramo, dir: v(Math.sin(g), -0.05, -Math.cos(g)), largo, ancho: 0.165,
        curva: -0.035, asim: 0.25, dibujo: 1,
      })
    }
    // Primarias: los "dedos" que se abren y se doblan hacia arriba
    for (let i = 0; i < 10; i++) {
      const t = i / 9
      const g = lerp(0.24, 1.5, Math.pow(t, 0.95))
      pluma(MUNECA.clone().lerp(MANO, 0.08 + t * 0.92).add(v(0, -0.03, 0)), {
        tramo: 2, dir: v(Math.sin(g), -0.03, -Math.cos(g)),
        largo: [1.92, 2.05, 2.2, 2.34, 2.46, 2.54, 2.56, 2.5, 2.36, 2.1][i], ancho: 0.165,
        curva: lerp(0.0, 0.17, t), asim: 0.35, dedo: Math.min(1, i / 3), color: NEGRO,
      })
    }
    // Cobertoras mayores, con la punta blanca
    for (let i = 0; i < 26; i++) {
      const t = i / 25
      const { p, tramo } = enBrazo(t)
      const g = lerp(0, 0.2, t)
      pluma(p.add(v(0, 0.045, -0.04)), {
        tramo, dir: v(Math.sin(g), -0.06, -Math.cos(g)), largo: 0.95 + ruido(0.04), ancho: 0.14,
        curva: -0.03, dibujo: 2,
      })
    }
    // Cobertoras primarias
    for (let i = 0; i < 11; i++) {
      const t = i / 10
      const g = lerp(0.24, 1.45, t)
      pluma(MUNECA.clone().lerp(MANO, t * 0.95).add(v(0, 0.035, 0)), {
        tramo: 2, dir: v(Math.sin(g), -0.03, -Math.cos(g)), largo: 0.88 - t * 0.2, ancho: 0.125, curva: 0.02,
      })
    }
    // Medianas y menores: cuatro filas hasta envolver el borde de ataque
    const filas = [[0.075, -0.0, 0.54, 0.125], [0.105, 0.07, 0.42, 0.11], [0.115, 0.13, 0.34, 0.1], [0.07, 0.2, 0.3, 0.09]]
    filas.forEach(([y, z, largo, ancho], f) => {
      const n = 26 + f * 3
      for (let i = 0; i < n; i++) {
        const t = (i + (f % 2) * 0.5) / n
        const { p, tramo } = enBrazo(t)
        pluma(p.add(v(ruido(0.015), y, z)), {
          tramo, dir: v(0.1 + ruido(0.08), -0.08 + f * 0.07, -1), arriba: v(0, 1, f * 0.22),
          largo: largo + ruido(0.03), ancho, curva: -0.05,
        })
      }
      for (let i = 0; i < 8; i++) {
        const t = i / 8
        const g = 0.35 + t * 0.7
        pluma(MUNECA.clone().lerp(MANO, t).add(v(0, y * 0.8, z * 0.6)), {
          tramo: 2, dir: v(Math.sin(g), -0.04, -Math.cos(g)), arriba: v(0, 1, f * 0.2),
          largo: largo * 0.85, ancho: ancho * 0.9, curva: -0.03,
        })
      }
    })
    // Álula
    for (let i = 0; i < 3; i++) {
      const g = 1.05 + i * 0.13
      pluma(MUNECA.clone().add(v(0.02, 0.07 + i * 0.012, 0.09)), {
        tramo: 2, dir: v(Math.sin(g), 0.0, -Math.cos(g)), largo: 0.72 - i * 0.1, ancho: 0.075, curva: 0.03,
      })
    }
    // Escapulares: cosen el ala con el lomo
    for (let i = 0; i < 28; i++) {
      const fila = Math.floor(i / 7)
      const t = (i % 7) / 6
      poner({
        lado, k: N.centro, demora: 0.1,
        raiz: v(lerp(0.14, 0.86 - fila * 0.1, t), 0.38 - t * 0.12 - fila * 0.015, 0.56 - fila * 0.2 - t * 0.05 + ruido(0.03)),
        dir: v(0.06 + t * 0.06, -0.12 - fila * 0.03, -1), arriba: v(0.18, 1, 0),
        largo: (0.62 + fila * 0.12) * (1 - t * t * 0.35) + ruido(0.05), ancho: 0.135, curva: -0.05,
      })
    }
  }

  // ── Cola ──
  for (let i = 0; i < 12; i++) {
    const s = (i / 11) * 2 - 1
    const g = s * 0.42
    poner({
      k: N.medio.clone().lerp(s > 0 ? N.arriba : N.abajo, Math.abs(s)), demora: 0.2,
      raiz: v(s * 0.13, 0.0 - Math.abs(s) * 0.03, -1.05), dir: v(Math.sin(g), -0.05, -Math.cos(g)),
      arriba: v(s * 0.12 + 0.1, 1, 0), largo: 1.5 - Math.abs(s) * 0.12, ancho: 0.16, curva: -0.02, color: NEGRO,
    })
  }
  for (let i = 0; i < 16; i++) {
    const s = ((i % 8) / 7) * 2 - 1
    const fila = Math.floor(i / 8)
    poner({
      k: N.medio, demora: 0.2, raiz: v(s * 0.15, 0.09 - Math.abs(s) * 0.05, -0.85 - fila * 0.16),
      dir: v(s * 0.25, -0.12, -1), arriba: v(s * 0.3, 1, 0), largo: 0.62, ancho: 0.125, curva: -0.03,
    })
  }

  // ── Cuerpo ──
  const radio = (z) => 0.47 * Math.sqrt(Math.max(0.06, 1 - Math.pow((z - 0.1) / 1.4, 2)))
  for (let f = 0; f < 13; f++) {
    const z = 0.95 - f * 0.165
    const R = radio(z)
    const n = Math.round(9 + R * 18)
    for (let i = 0; i < n; i++) {
      const g = ((i + (f % 2) * 0.5) / n) * Math.PI * 2
      const afuera = v(Math.cos(g), Math.sin(g) * 0.95, 0)
      const caida = (radio(z - 0.3) - R) / 0.3
      poner({
        k: z > 0.2 ? N.centro : N.medio, demora: 0.05,
        raiz: v(Math.cos(g) * R, 0.02 + Math.sin(g) * R * 0.84, z + ruido(0.02)),
        dir: v(Math.cos(g) * caida + ruido(0.08), Math.sin(g) * caida, -1), arriba: afuera,
        largo: 0.44 + ruido(0.05), ancho: 0.125, curva: -0.05, comba: 0.6,
      })
    }
  }

  // ── Collar de plumón ──
  for (let f = 0; f < 5; f++) {
    for (let i = 0; i < 30; i++) {
      const g = ((i + f * 0.4) / 30) * Math.PI * 2
      const R = 0.2 + f * 0.022
      poner({
        k: N.centro, demora: 0.45,
        raiz: v(Math.cos(g) * R, 0.07 + Math.sin(g) * R, 1.13 - f * 0.055 + ruido(0.02)),
        dir: v(Math.cos(g) * 0.75 + ruido(0.25), Math.sin(g) * 0.75 + ruido(0.25), -0.75),
        arriba: v(Math.cos(g), Math.sin(g), 0.6), largo: 0.23 + ruido(0.04), ancho: 0.07,
        curva: -0.18, comba: 0.8, dibujo: 3, color: BLANCO,
      })
    }
  }
  return plumas
}
