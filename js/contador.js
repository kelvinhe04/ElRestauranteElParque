// Cuenta una visita por persona y por día. No lee ni muestra los totales:
// eso solo se ve en la página privada de visitas.
import {
    ref,
    set,
    push,
    increment,
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";
import { signInAnonymously } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { conectar, fechaDeHoy } from "./firebase.js";

const fechaHoy = fechaDeHoy();

// Las pruebas en tu computadora y las vistas previas de Netlify no cuentan
const esPrueba = /^(localhost|127\.0\.0\.1)$|--/.test(location.hostname);

async function contarVisita() {
    const { db, auth } = conectar("menu");
    await signInAnonymously(auth);
    await set(ref(db, "visitas/" + fechaHoy), increment(1));
    document.cookie = `visitaHoy=${fechaHoy}; max-age=315360000; path=/`;

    await set(push(ref(db, "visitasDetalladas/" + fechaHoy)), {
        marca: navigator.vendor || "Unknown",
        modelo: navigator.userAgentData
            ? navigator.userAgentData.mobile
                ? "Mobile"
                : "Desktop"
            : "Unknown",
        navegador: navigator.userAgent,
        sistema: navigator.platform,
        timestamp: new Date().toISOString(),
        tipo: /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop",
    });
}

if (!esPrueba && !document.cookie.includes("visitaHoy=" + fechaHoy)) {
    contarVisita().catch(() => {
        // Si el contador falla, el menú sigue funcionando y no se muestra nada
    });
}
