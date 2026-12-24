// Temáticas que se activan solas según la fecha de Panamá.
// Para cambiar las fechas de una temporada, edita temporadaDeHoy().
// Los colores están en style.css (Temporadas), los dibujos en img/temporadas/
// y la nieve, el confeti y los murciélagos en particulas.js.
//
// Para verla fuera de fecha: agrega ?temporada=halloween (o patrias, navidad) a la dirección.

export function temporadaDeHoy() {
    const prueba = new URLSearchParams(location.search).get("temporada");
    if (Object.hasOwn(TEMPORADAS, prueba)) return prueba;

    const [, mes, dia] = new Date()
        .toLocaleDateString("sv-SE", { timeZone: "America/Panama" })
        .split("-")
        .map(Number);

    if (mes === 12 || (mes === 1 && dia <= 6)) return "navidad";
    if (mes === 11) return "patrias";
    if (mes === 10 && dia >= 15) return "halloween";
    return null;
}

const estrella = (x, y, radio, color) => {
    const puntos = Array.from({ length: 10 }, (_, i) => {
        const angulo = (Math.PI / 5) * i - Math.PI / 2;
        const r = i % 2 ? radio * 0.42 : radio;
        return `${(x + Math.cos(angulo) * r).toFixed(1)} ${(y + Math.sin(angulo) * r).toFixed(1)}`;
    });
    return `<path fill="${color}" d="M${puntos.join("L")}Z"/>`;
};

const foco = (color, brillo) => `
    <rect x="-4.5" y="-1" width="9" height="8" rx="2" fill="#23483a"/>
    <g class="foco">
        <circle cy="17" r="19" fill="${color}" opacity=".22"/>
        <path d="M-5.5 7h11c4 5 5 9 4 13-1.5 5-6 9-9.5 12-3.5-3-8-7-9.5-12-1-4 0-8 4-13Z" fill="${color}"/>
        <path d="M-4 12c-2 4-2 7-1 9" stroke="${brillo}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </g>`;

const farolito = `
    <path d="M0 0v9M0 37v13M-3 38v9M3 38v9" stroke="#f0c65f" stroke-width="1.6"/>
    <g class="foco">
        <circle cy="23" r="25" fill="#ffb14a" opacity=".22"/>
        <ellipse cy="23" rx="15" ry="13" fill="#ec3a2d"/>
        <path d="M-6 11q-7 12 0 24M6 11q7 12 0 24M0 10v26" stroke="#ffc24d" stroke-width="1.2" fill="none"/>
    </g>
    <path d="M-7 8H7v4H-7ZM-7 34H7v4H-7Z" fill="#f0c65f"/>`;

// Rama de pino: varias pasadas de agujas sobre la misma curva
const pino = (d) =>
    [
        ["#0d3f29", 9, ""],
        ["#15573a", 19, "1.6 3.4"],
        ["#1f7a50", 15, "1.8 4.2"],
        ["#3da473", 10, "1.4 6.5"],
    ]
        .map(([color, grosor, guion]) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-dasharray="${guion}"/>`)
        .join("");

const cuerda = (d) => `<path d="${d}" fill="none" stroke="var(--cuerda)" stroke-width="2"/>`;

const banderin = (color, dibujo = "") => `<path d="M-18 0h36L0 42Z" fill="${color}"/>${dibujo}`;

const calabaza = `
    <path d="M0 0v12" stroke="#3b2a18" stroke-width="2"/>
    <path d="M-1 8q5-5 8-2" stroke="#4c7a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="-8" cy="27" rx="10" ry="14" fill="#e06a12"/>
    <ellipse cx="8" cy="27" rx="10" ry="14" fill="#d45f0c"/>
    <ellipse cy="27" rx="9" ry="15" fill="#f5821f"/>
    <path d="M-10 24l4-6 4 6ZM2 24l4-6 4 6ZM-11 30q11 5 22 0-3 9-11 9t-11-9Z" fill="#ffe27a"/>`;

// "saludo" va sobre el paisaje de la portada y "cuerda" es lo que sostiene la guirnalda.
// "adornos" son los dibujos que cuelgan de la guirnalda, desde el punto 0,0.
export const TEMPORADAS = {
    navidad: {
        nombre: { en: "Christmas", es: "Navidad" },
        saludo: { en: "Merry Christmas", es: "Feliz Navidad" },
        icono: `<svg width="20" height="20" viewBox="0 0 24 24">
            ${estrella(12, 4.5, 3.5, "#f3b92b")}
            <path d="M12 6 6.5 13h2.8L5 19h14l-4.3-6h2.8Z" fill="#2a8a57"/>
            <path d="M10.5 19h3v3h-3Z" fill="#8a5a2b"/>
        </svg>`,
        cuerda: pino,
        separacion: 62,
        porArco: 4,
        giro: 0.4,
        adornos: [
            foco("#e23b34", "#ff8d7a"),
            foco("#f3b92b", "#ffe08a"),
            farolito,
            foco("#fff1d6", "#fff"),
            `<path d="M0 0v10" stroke="#c9952b" stroke-width="2"/>
            <rect x="-5" y="9" width="10" height="6" rx="1.5" fill="#d9a531"/>
            <circle cy="29" r="15" fill="#c2222f"/>
            <path d="M-14.5 25a15 15 0 0 0 29 0q-14 7-29 0Z" fill="#f4efe4"/>
            <path d="M-9 21a11 11 0 0 1 7-6" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7" fill="none"/>`,
        ],
    },
    patrias: {
        nombre: { en: "Independence", es: "Fiestas Patrias" },
        saludo: { en: "Long live Panama!", es: "¡Viva Panamá!" },
        icono: `<svg width="22" height="20" viewBox="0 0 24 20">
            <rect x="1" y="2" width="22" height="16" rx="2.5" fill="#fff"/>
            <path d="M12 2h8.5A2.5 2.5 0 0 1 23 4.5V10H12Z" fill="#d11f33"/>
            <path d="M1 10h11v8H3.5A2.5 2.5 0 0 1 1 15.5Z" fill="#1c50a3"/>
            ${estrella(6.5, 6.2, 2.8, "#1c50a3")}${estrella(17.5, 14.2, 2.8, "#d11f33")}
        </svg>`,
        separacion: 40,
        porArco: 6,
        giro: 1,
        adornos: [
            banderin("#fff", estrella(0, 14, 9, "#1c50a3")),
            banderin("#d11f33"),
            banderin("#1c50a3"),
            banderin("#fff", estrella(0, 14, 9, "#d11f33")),
        ],
    },
    halloween: {
        nombre: { en: "Halloween", es: "Halloween" },
        saludo: { en: "Happy Halloween", es: "Feliz Halloween" },
        icono: `<svg width="20" height="20" viewBox="-20 4 40 40">${calabaza}</svg>`,
        separacion: 62,
        porArco: 4,
        giro: 0.4,
        adornos: [
            calabaza,
            `<path d="M0 0v12" stroke="#8b86a0" stroke-width="1.5"/>
            <path d="M0 14c-4 0-5 4-8 4-8 0-14-6-18-9 1 8 3 13 6 17 2-2 6-2 8 1 2-2 4-2 5 0l7 8 7-8c1-2 3-2 5 0 2-3 6-3 8-1 3-4 5-9 6-17-4 3-10 9-18 9-3 0-4-4-8-4Z" fill="var(--murcielago)"/>
            <circle cx="-3" cy="20" r="1.3" fill="#ffd35c"/>
            <circle cx="3" cy="20" r="1.3" fill="#ffd35c"/>`,
            `<path d="M0 0v10" stroke="#8b86a0" stroke-width="1.5"/>
            <path d="M-13 24a13 14 0 0 1 26 0v20l-5-4-4 4-4-4-4 4-4-4-5 4Z" fill="#fbf8ff"/>
            <path d="M8 13a13 14 0 0 1 5 11v20l-5-4Z" fill="#d9d1ea"/>
            <ellipse cx="-4" cy="24" rx="2" ry="3" fill="#2a1a40"/>
            <ellipse cx="4" cy="24" rx="2" ry="3" fill="#2a1a40"/>`,
        ],
    },
};

// Dibuja la guirnalda: arcos de cuerda con los adornos colgando
export function dibujarGuirnalda(clave) {
    const { cuerda: hilo = cuerda, separacion, porArco, giro, adornos } = TEMPORADAS[clave];
    const ancho = separacion * porArco;
    const arcos = 9;
    const caida = 20;
    let hilos = "";
    let dibujo = "";
    let n = 0;

    for (let i = 0; i < arcos; i++) {
        hilos += `M${i * ancho} 3Q${(i + 0.5) * ancho} ${3 + caida * 2} ${(i + 1) * ancho} 3`;

        for (let j = 0; j < porArco; j++, n++) {
            const u = (j + 0.5) / porArco;
            const x = (i + u) * ancho;
            const y = 3 + caida * 4 * u * (1 - u);
            const angulo = ((Math.atan((caida * 4 * (1 - 2 * u)) / ancho) * 180) / Math.PI) * giro;
            dibujo += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angulo.toFixed(1)})" style="--k:${n % 5}">${adornos[n % adornos.length]}</g>`;
        }
    }

    return `<svg width="${arcos * ancho}" height="78" viewBox="0 0 ${arcos * ancho} 78">${hilo(hilos)}${dibujo}</svg>`;
}
