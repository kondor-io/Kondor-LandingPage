import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { crearHuesos, crearPlumas, PIVOTES } from './condor.js'
import { crearMallaHuesos, crearMallaPlumas } from './mallas.js'
import { quieto } from '../lib/movimiento.js'

const DURACION = 2.9 // segundos de la K al cóndor
const ENVERGADURA = 12.6

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const rampa = (x, a, b) => clamp01((x - a) / (b - a))
const suave = (x) => x * x * (3 - 2 * x)
const frena = (x) => 1 - Math.pow(1 - x, 3)
const lerp = THREE.MathUtils.lerp
const EJE_Z = new THREE.Vector3(0, 0, 1)

/**
 * Dibuja la K que se transforma en cóndor.
 * modo 'inicio': nace como K y vuela al bajar. modo 'contacto': llega volando y vuelve a ser la K.
 * alCambiar({ m, dia, p }) avisa en cada cuadro para acompañar con el fondo y los textos.
 * Lanza un error si el navegador no tiene WebGL. Devuelve la función que lo desmonta.
 */
export function montarCondor({ canvas, seccion, modo, alCambiar }) {
  const contacto = modo === 'contacto'
  const liviano = matchMedia('(pointer: coarse)').matches || innerWidth <= 760
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = !liviano

  const escena = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  camara.position.z = 14

  const sol = new THREE.DirectionalLight(0xffffff, 2)
  sol.position.set(-5, 7, 7)
  sol.castShadow = !liviano
  sol.shadow.mapSize.set(2048, 2048)
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 6, bottom: -6, near: 1, far: 25 })
  sol.shadow.normalBias = 0.02
  sol.shadow.bias = -0.0005
  escena.add(sol)

  const huesos = crearHuesos()
  const plumas = crearPlumas()
  const mH = crearMallaHuesos(huesos, liviano)
  const mP = crearMallaPlumas(plumas, liviano)
  escena.add(mH.malla, mP.malla)

  let altoVista = 1
  let anchoVista = 1
  let movil = false
  let definicion = Math.min(devicePixelRatio, 2)
  // En el celular la K ocupa el lugar que queda entre la barra y el título
  const texto = contacto ? null : seccion.querySelector('.texto-inicio')
  let kMovil = { esc: 0.72, y: 0 }
  const medidor = new ResizeObserver(medir)
  medidor.observe(canvas)
  if (texto) medidor.observe(texto)
  medir()
  function medir() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(definicion)
    renderer.setSize(w, h, false)
    camara.aspect = w / h
    camara.updateProjectionMatrix()
    altoVista = 2 * camara.position.z * Math.tan(THREE.MathUtils.degToRad(15))
    anchoVista = altoVista * camara.aspect
    movil = w <= 760 && (contacto || h > w) // acostado hay lugar para la K al costado
    if (movil && texto) {
      const arriba = 64
      const abajo = texto.offsetTop - 16
      const porPixel = altoVista / h
      kMovil = {
        esc: Math.max(0.3, Math.min(0.72, anchoVista / 4.6, ((abajo - arriba) * porPixel) / 3.1)),
        y: altoVista / 2 - ((arriba + abajo) / 2) * porPixel,
      }
    }
  }

  const leerScroll = () => {
    const r = seccion.getBoundingClientRect()
    // En el celular sigue contando mientras la escena se va, para que el cóndor no desaparezca antes
    return Math.min(movil ? 1.7 : 1, Math.max(0, -r.top / (r.height - canvas.clientHeight)))
  }

  const puntero = { x: 0, y: 0 }
  const mirada = { x: 0, y: 0 }
  const mirar = (e) => {
    if (e.pointerType === 'touch') return
    puntero.x = (e.clientX / innerWidth) * 2 - 1
    puntero.y = (e.clientY / innerHeight) * 2 - 1
  }
  if (!quieto) addEventListener('pointermove', mirar, { passive: true })

  // Cóndor visto desde arriba y atrás, subiendo hacia el fondo
  const ARRIBA = new THREE.Vector3(0, 0.5, 0.866)
  const ADELANTE = new THREE.Vector3(0, 0.866, -0.5)
  const base = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(ARRIBA, ADELANTE), ARRIBA, ADELANTE),
  )
  const giroAve = new THREE.Quaternion()
  const giroK = new THREE.Quaternion()
  const q = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const posAve = new THREE.Vector3()
  const posK = new THREE.Vector3()
  const [kA, kB, cA, cB, dir, nor] = Array.from({ length: 6 }, () => new THREE.Vector3())
  const uno = new THREE.Vector3(1, 1, 1)

  // Matriz de cada tramo del ala (hombro, codo, muñeca) para cada lado, en el mundo
  const mundo = new THREE.Matrix4()
  const tramos = { 1: [], '-1': [] }
  for (const l of [1, -1]) for (let i = 0; i < 3; i++) tramos[l].push(new THREE.Matrix4())
  const cadena = new THREE.Matrix4()
  const paso = new THREE.Matrix4()
  const espejo = new THREE.Matrix4().makeScale(-1, 1, 1)
  const armarTramos = (angulos) => {
    for (const l of [1, -1]) {
      cadena.copy(mundo)
      if (l < 0) cadena.multiply(espejo)
      for (let i = 0; i < 3; i++) {
        const p = PIVOTES[i]
        cadena.multiply(paso.makeTranslation(p.x, p.y, p.z))
          .multiply(paso.makeRotationZ(angulos[i]))
          .multiply(paso.makeTranslation(-p.x, -p.y, -p.z))
        tramos[l][i].copy(cadena)
      }
    }
  }
  const matrizDe = (x) => (x.lado ? tramos[x.lado][x.tramo] : mundo)

  /** m: avance K -> cóndor (0 a 1, por tiempo) · p: scroll · t: reloj */
  function actualizar(m, p, t) {
    const escK = contacto ? Math.min(1.5, anchoVista / (movil ? 5.2 : 9.4)) : movil ? kMovil.esc : Math.min(1.55, anchoVista / 8.6)
    const escC = contacto ? Math.min(0.8, (anchoVista * (movil ? 0.98 : 0.56)) / ENVERGADURA) : movil ? Math.max(0.29, anchoVista / 13.2) : Math.min(1, (anchoVista * 0.84) / ENVERGADURA)
    const viaje = suave(rampa(m, 0.05, 0.7))
    const salida = contacto ? 0 : movil ? rampa(p, 0.8, 1.6) : rampa(p, 0.45, 1)
    const centroX = contacto && !movil ? anchoVista * 0.25 : 0

    if (contacto) posK.set(centroX, 0, 0)
    else posK.set(movil ? 0 : anchoVista * 0.25, movil ? kMovil.y : 0, 0).multiplyScalar(1 - viaje)
    euler.set(mirada.y * 0.16, (-0.38 + mirada.x * 0.24 + Math.sin(t * 0.5) * 0.07) * (1 - viaje), 0)
    q.setFromAxisAngle(EJE_Z, suave(rampa(m, 0, 0.42)) * Math.PI * 0.5)
    giroK.setFromEuler(euler).multiply(q)

    posAve.set(
      centroX + Math.sin(t * 0.4) * 0.12 + salida * anchoVista * 0.06,
      (movil ? 0.4 : 0.35) + Math.sin(t * 0.7) * 0.09 + salida * salida * (altoVista * 0.5 + 3),
      -salida * 2,
    )
    euler.set(
      mirada.y * 0.1 - 0.05,
      0.2 - mirada.x * 0.14 + Math.sin(t * 0.35) * 0.06,
      (movil && !contacto ? 0.42 : 0) - 0.13 * suave(rampa(m, 0.5, 1)) + Math.sin(t * 0.45) * 0.05,
    )
    giroAve.setFromEuler(euler).multiply(base)
    mundo.compose(posAve, giroAve, uno.setScalar(escC))

    // Alas: en V al nacer, un golpe hacia abajo que las abre y luego planeo,
    // con un aleteo corto cada tanto.
    const golpe = lerp(1, 0, frena(rampa(m, 0.42, 0.86)))
    const rebote = Math.sin(rampa(m, 0.62, 1) * Math.PI) * -0.16
    const ciclo = (t % 8) / 8
    const aleteo = quieto || m < 1 ? 0 : Math.sin(rampa(ciclo, 0.72, 1) * Math.PI)
    const f = t * 4.4
    armarTramos([
      0.13 + golpe * 0.75 + rebote + Math.sin(f) * 0.24 * aleteo,
      -0.03 + golpe * 0.12 + rebote * 0.5 + Math.sin(f - 0.8) * 0.17 * aleteo,
      0.04 - golpe * 0.1 + rebote * 0.4 + Math.sin(f - 1.5) * 0.22 * aleteo + Math.sin(t * 1.3) * 0.015,
    ])

    // Huesos: de la K al esqueleto
    const mh = suave(rampa(m, 0.26, 0.74))
    const fino = suave(rampa(m, 0.26, 0.58)) // el grosor se adelanta al movimiento
    const tinte = suave(rampa(m, 0.34, 0.62))
    huesos.forEach((h, i) => {
      kA.copy(h.k.a).multiplyScalar(escK).applyQuaternion(giroK).add(posK)
      kB.copy(h.k.b).multiplyScalar(escK).applyQuaternion(giroK).add(posK)
      const M = matrizDe(h)
      kA.lerp(cA.copy(h.a).applyMatrix4(M), mh)
      kB.lerp(cB.copy(h.b).applyMatrix4(M), mh)
      nor.set(0, 1, 0).transformDirection(M)
      mH.attr.iA.setXYZW(i, kA.x, kA.y, kA.z, lerp(h.k.ra * escK, h.ra * escC, fino))
      mH.attr.iB.setXYZW(i, kB.x, kB.y, kB.z, lerp(h.k.rb * escK, h.rb * escC, fino))
      mH.attr.iUp.setXYZ(i, nor.x, nor.y, nor.z)
      mH.attr.iForma.setXYZW(i, lerp(h.k.cuello, h.cuello, fino), lerp(1, h.chato, fino), h.curva * mh, tinte)
    })

    // Plumas: brotan pegadas al brazo y se abren en abanico, del hombro a la punta
    mP.malla.visible = m > 0.3
    if (mP.malla.visible) {
      plumas.forEach((h, i) => {
        const g = frena(rampa(m, 0.34 + h.demora * 0.2, 0.74 + h.demora * 0.26))
        const M = matrizDe(h)
        kA.copy(h.k).multiplyScalar(escK).applyQuaternion(giroK).add(posK)
        kA.lerp(cA.copy(h.raiz).applyMatrix4(M), mh)
        dir.copy(h.dir)
        if (h.lado) dir.x += (1 - g) * 1.6 // plegada contra el brazo
        dir.normalize().transformDirection(M)
        nor.copy(h.arriba).transformDirection(M)
        const e = escC * g
        mP.attr.iRaiz.setXYZW(i, kA.x, kA.y, kA.z, h.largo * e)
        mP.attr.iDir.setXYZW(i, dir.x, dir.y, dir.z, h.ancho * escC * Math.min(1, g * 1.5))
        mP.attr.iUp.setXYZ(i, nor.x, nor.y, nor.z)
      })
      for (const a of Object.values(mP.attr)) a.needsUpdate = true
    }
    for (const a of Object.values(mH.attr)) a.needsUpdate = true

    const dia = suave(rampa(m, 0.2, 0.66))
    sol.intensity = lerp(2, 3.1, dia)
    escena.environmentIntensity = lerp(0.36, 0.62, dia)

    if (!quieto) alCambiar({ m, dia, p, movil })
  }

  let p = leerScroll()
  // El scroll solo dispara: la transformación corre a su propio ritmo
  const leerDestino = () => (contacto
    ? Number(seccion.getBoundingClientRect().top > innerHeight * 0.35)
    : Number(leerScroll() > 0.02))
  // Si el scroll va más rápido que la transformación, la apura un poco, sin que llegue a verse cortada
  const alcanzar = (k, dt) => {
    const max = liviano ? (dt / DURACION) * 1.2 : 1
    if (contacto) {
      const tope = 1 - rampa(-seccion.getBoundingClientRect().top / innerHeight, -0.25, 0.3)
      if (m > tope) m -= Math.min(max, (m - tope) * k)
    } else {
      const piso = rampa(p, 0.15, 0.85)
      if (m < piso) m += Math.min(max, (piso - m) * k)
    }
  }
  let m = leerDestino()
  let fundido = m // con las animaciones apagadas, un fundido suave en lugar de la transformación
  let previo = performance.now()
  let t = 0
  let visible = true
  const vigia = new IntersectionObserver((entradas) => { visible = entradas.at(-1).isIntersecting })
  vigia.observe(canvas)

  // Antes de mostrar nada se dibuja el cóndor entero: deja todo preparado y mide la potencia del
  // equipo, para elegir la definición ahora y no en medio de la transformación
  const gl = renderer.getContext()
  const pixel = new Uint8Array(4)
  const cronometrar = () => {
    const inicio = performance.now()
    renderer.render(escena, camara)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel) // espera a que la placa termine
    return performance.now() - inicio
  }
  actualizar(1, p, 0)
  cronometrar()
  const ms = Math.min(cronometrar(), cronometrar(), cronometrar())
  if (ms > 7) {
    definicion = Math.min(definicion, ms > 14 ? 1 : 1.5)
    medir()
  }
  actualizar(m, p, 0)

  renderer.setAnimationLoop((ahora) => {
    const dt = Math.min(0.1, Math.max(0, (ahora - previo) / 1000))
    previo = ahora
    if (!visible) return
    if (!quieto) t += dt
    const k = quieto ? 1 : 1 - Math.exp(-dt * 9)
    p += (leerScroll() - p) * k
    const destino = leerDestino()
    if (quieto) {
      if (fundido !== destino) canvas.style.transition = 'none' // la opacidad la lleva el fundido
      fundido = clamp01(fundido + Math.sign(destino - fundido) * Math.min(dt / 0.9, Math.abs(destino - fundido)))
      m = fundido < 0.5 ? 0 : 1
      canvas.style.opacity = suave(Math.abs(fundido * 2 - 1))
      alCambiar({ m: fundido, dia: suave(fundido), p, movil })
    } else {
      m = clamp01(m + Math.sign(destino - m) * (dt / DURACION))
      alcanzar(k, dt)
    }
    mirada.x += (puntero.x - mirada.x) * k * 0.5
    mirada.y += (puntero.y - mirada.y) * k * 0.5
    actualizar(m, p, t)
    renderer.render(escena, camara)
  })

  return () => {
    renderer.setAnimationLoop(null)
    removeEventListener('pointermove', mirar)
    medidor.disconnect()
    vigia.disconnect()
    escena.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
      o.customDepthMaterial?.dispose()
    })
    escena.environment.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}
