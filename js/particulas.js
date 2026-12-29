// Lo que cae o vuela detrás del menú: pétalos de ciruelo todo el año,
// nieve en Navidad, confeti y fuegos artificiales en las patrias, murciélagos en Halloween.

const lienzo = document.getElementById("particulas");
const ctx = lienzo.getContext("2d");
const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
const azar = (min, max) => min + Math.random() * (max - min);
const uno = (lista) => lista[Math.floor(Math.random() * lista.length)];

let ancho = 0;
let alto = 0;
let clave = null;
let piezas = [];
let chispas = [];
let proximoFuego = 0;
let cuadro = 0;
let antes = 0;
let colorMurcielago = "#fff";
let ultimoScroll = -1000;

const TIPOS = {
    casa: {
        porPantalla: 30,
        crear: () => ({
            r: azar(4, 8),
            vy: azar(16, 34),
            vx: azar(-18, -4),
            giro: azar(0, 6),
            vg: azar(-0.9, 0.9),
            alfa: azar(0.45, 0.9),
            color: uno(["#ffc3ae", "#ffe0cf", "#ff9f86"]),
        }),
        dibujar(p, t) {
            ctx.translate(p.x + Math.sin(t * 0.8 + p.fase) * 22, p.y);
            ctx.rotate(p.giro);
            ctx.scale(1, 0.45 + 0.4 * Math.cos(t * 1.2 + p.fase)); // Se mece al caer
            ctx.globalAlpha = p.alfa;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(-p.r, 0);
            ctx.quadraticCurveTo(-p.r * 0.2, -p.r, p.r, -p.r * 0.3);
            ctx.lineTo(p.r * 0.72, 0);
            ctx.lineTo(p.r, p.r * 0.3);
            ctx.quadraticCurveTo(-p.r * 0.2, p.r, -p.r, 0);
            ctx.fill();
        },
    },
    navidad: {
        porPantalla: 95,
        crear: () => {
            const cristal = Math.random() < 0.16;
            const r = cristal ? azar(6, 11) : azar(1.2, 4);
            return { cristal, r, vy: 14 + r * (cristal ? 3 : 11), vx: azar(-6, 6), giro: azar(0, 6), vg: azar(-0.6, 0.6), alfa: azar(0.45, 0.95) };
        },
        dibujar(p, t) {
            ctx.translate(p.x + Math.sin(t * 0.7 + p.fase) * 16, p.y);
            ctx.globalAlpha = p.alfa;
            if (!p.cristal) {
                ctx.fillStyle = "#fff";
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, 7);
                ctx.fill();
                return;
            }
            // Copo de seis puntas
            ctx.rotate(p.giro);
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                ctx.rotate(Math.PI / 3);
                ctx.moveTo(0, 0);
                ctx.lineTo(0, p.r);
                ctx.moveTo(-p.r * 0.28, p.r * 0.85);
                ctx.lineTo(0, p.r * 0.55);
                ctx.lineTo(p.r * 0.28, p.r * 0.85);
            }
            ctx.stroke();
        },
    },
    patrias: {
        porPantalla: 60,
        crear: () => ({
            r: azar(4, 7),
            vy: azar(28, 62),
            vx: azar(-10, 10),
            giro: azar(0, 6),
            vg: azar(-2.4, 2.4),
            alfa: azar(0.75, 1),
            color: uno(["#fff", "#ff3b49", "#5aa2ff"]),
        }),
        dibujar(p, t) {
            ctx.translate(p.x + Math.sin(t + p.fase) * 14, p.y);
            ctx.rotate(p.giro);
            ctx.scale(1, Math.cos(t * 3 + p.fase)); // El papelito da vueltas al caer
            ctx.globalAlpha = p.alfa;
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
        },
    },
    halloween: {
        porPantalla: 46,
        crear: (i) => {
            const murcielago = i % 5 === 0;
            return murcielago
                ? { murcielago, r: azar(0.7, 1.5), vy: 0, vx: azar(34, 74) * uno([-1, 1]), giro: 0, vg: 0, alfa: 0.95 }
                : { r: azar(1.2, 2.8), vy: azar(-34, -12), vx: azar(-8, 8), giro: 0, vg: 0, alfa: azar(0.4, 0.95) };
        },
        dibujar(p, t) {
            if (!p.murcielago) {
                // Brasa que sube
                ctx.translate(p.x + Math.sin(t + p.fase) * 12, p.y);
                ctx.globalAlpha = p.alfa * (0.6 + 0.4 * Math.sin(t * 4 + p.fase));
                ctx.fillStyle = "#ff9d3c";
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, 7);
                ctx.fill();
                return;
            }
            const ala = Math.sin(t * 11 + p.fase) * 9;
            ctx.translate(p.x, p.y + Math.sin(t * 1.3 + p.fase) * 34);
            ctx.scale(p.r, p.r);
            ctx.globalAlpha = p.alfa;
            ctx.fillStyle = colorMurcielago;
            ctx.beginPath();
            for (const lado of [-1, 1]) {
                ctx.moveTo(0, -2);
                ctx.quadraticCurveTo(lado * 9, -6 - ala, lado * 23, -4 - ala);
                ctx.quadraticCurveTo(lado * 17, 1 - ala * 0.5, lado * 15, 5 - ala * 0.3);
                ctx.quadraticCurveTo(lado * 11, 1, lado * 8, 6);
                ctx.quadraticCurveTo(lado * 5, 3, 0, 6);
            }
            ctx.ellipse(0, 1, 3.4, 6, 0, 0, 7);
            ctx.moveTo(-3, -4);
            ctx.lineTo(-2.4, -9);
            ctx.lineTo(0, -5);
            ctx.lineTo(2.4, -9);
            ctx.lineTo(3, -4);
            ctx.fill();
        },
    },
};

function nueva(i, enCualquierLado) {
    const p = TIPOS[clave].crear(i);
    p.fase = azar(0, 6);
    p.x = azar(0, ancho);
    p.y = enCualquierLado || p.murcielago ? azar(0, alto) : p.vy < 0 ? alto + 20 : -20;
    return p;
}

function lanzarFuego() {
    const x = azar(ancho * 0.08, ancho * 0.92);
    const y = azar(alto * 0.12, alto * 0.5);
    const color = uno(["#ffffff", "#ff4d5a", "#6db0ff", "#ffd76a"]);
    const fuerza = azar(110, 190);
    for (let i = 0; i < 44; i++) {
        const angulo = (Math.PI * 2 * i) / 44;
        const v = fuerza * (i % 2 ? 1 : 0.62) * azar(0.92, 1.05);
        chispas.push({ x, y, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v, vida: 1, color: i % 2 ? color : "#fff" });
    }
}

function moverChispas(dt) {
    chispas = chispas.filter((c) => (c.vida -= dt * 0.62) > 0);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (const c of chispas) {
        const freno = 1 - dt * 1.5;
        c.vx *= freno;
        c.vy = c.vy * freno + 34 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        ctx.globalAlpha = Math.min(1, c.vida * 1.5);
        ctx.strokeStyle = c.color;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * 0.07, c.y - c.vy * 0.07);
        ctx.stroke();
    }
}

function pintar(ahora) {
    cuadro = requestAnimationFrame(pintar);

    // Cada dibujo obliga a recalcular el vidrio que va encima. Con 60 por segundo se ve
    // igual en cualquier pantalla, y durante el scroll bastan 30 para dejarle el paso
    const espera = ahora - ultimoScroll < 150 ? 1000 / 30 : 1000 / 60;
    if (ahora - antes < espera - 2) return;

    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const t = ahora / 1000;
    ctx.clearRect(0, 0, ancho, alto);

    if (clave === "patrias") {
        if (t > proximoFuego) {
            lanzarFuego();
            proximoFuego = t + azar(1.1, 2.6);
        }
        moverChispas(dt);
    }

    piezas.forEach((p, i) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.giro += p.vg * dt;
        if (p.y > alto + 24 || p.y < -24) p = piezas[i] = nueva(i);
        if (p.x > ancho + 60) p.x = -60;
        if (p.x < -60) p.x = ancho + 60;
        ctx.save();
        TIPOS[clave].dibujar(p, t);
        ctx.restore();
    });
    ctx.globalAlpha = 1;
}

function medir() {
    const densidad = Math.min(devicePixelRatio || 1, 1.5);
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    lienzo.width = ancho * densidad;
    lienzo.height = alto * densidad;
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    if (!clave) return;
    // Menos piezas en pantallas chicas
    const cantidad = Math.round(TIPOS[clave].porPantalla * Math.min(1, Math.max(0.42, (ancho * alto) / 1200000)));
    while (piezas.length < cantidad) piezas.push(nueva(piezas.length, true));
    piezas.length = cantidad;
}

function arrancar() {
    cancelAnimationFrame(cuadro);
    ctx.clearRect(0, 0, ancho, alto);
    if (!clave || document.hidden || menosMovimiento.matches) return;
    colorMurcielago = getComputedStyle(document.body).getPropertyValue("--murcielago");
    antes = performance.now();
    cuadro = requestAnimationFrame(pintar);
}

// Se llama al cambiar de temporada o entre claro y oscuro
export function ponerParticulas(temporada) {
    if (temporada !== clave) {
        clave = temporada;
        piezas = [];
        chispas = [];
        medir();
    }
    arrancar();
}

addEventListener("resize", medir);
addEventListener("scroll", () => (ultimoScroll = performance.now()), { passive: true });
document.addEventListener("visibilitychange", arrancar);
menosMovimiento.addEventListener("change", arrancar);
