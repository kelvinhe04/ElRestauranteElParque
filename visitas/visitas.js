// Página privada: solo la cuenta del dueño recibe los datos (lo decide Firebase).
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";
import {
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { conectar, fechaDeHoy } from "/js/firebase.js";
import { temporadaDeHoy, dibujarGuirnalda } from "/js/temporadas.js";
import { ponerParticulas } from "/js/particulas.js";

const { db, auth } = conectar("visitas");
const $ = (id) => document.getElementById(id);
const formato = (n) => n.toLocaleString("en-US");
const plural = (n) => `${formato(n)} ${n === 1 ? "visita" : "visitas"}`;

let verTodos = false;
let dejarDeLeer = null;
let diasDibujados = [];

//
//
// Temporada: la misma del menú, y apagada si ahí se apagó
//
//
let temporada = temporadaDeHoy();
try {
    if (localStorage.getItem("temporada") === "no") temporada = null;
} catch {
    // Navegación privada: se queda encendida
}

if (temporada) {
    document.body.classList.add("fiesta", temporada);
    $("guirnalda").innerHTML = dibujarGuirnalda(temporada);
}
ponerParticulas(temporada || "casa");

//
//
// Fechas: se guardan como YYYY-MM-DD
//
//
const aFecha = (clave) => new Date(clave + "T12:00:00Z");

function restarDias(clave, dias) {
    const fecha = aFecha(clave);
    fecha.setUTCDate(fecha.getUTCDate() - dias);
    return fecha.toISOString().slice(0, 10);
}

function fechaLarga(clave) {
    const texto = aFecha(clave).toLocaleDateString("es", {
        timeZone: "UTC",
        weekday: "long",
        day: "numeric",
        month: "long",
        ...(clave.slice(0, 4) !== fechaDeHoy().slice(0, 4) && { year: "numeric" }),
    });
    return texto[0].toUpperCase() + texto.slice(1);
}

const fechaCorta = (clave) =>
    aFecha(clave).toLocaleDateString("es", { timeZone: "UTC", day: "numeric", month: "short" });

//
//
// Dibujar los datos
//
//
function mostrarDatos(visitas) {
    const hoy = fechaDeHoy();
    const dias = Array.from({ length: 30 }, (_, i) => {
        const clave = restarDias(hoy, 29 - i);
        return { clave, n: visitas[clave] || 0 };
    });
    const sumar = (lista) => lista.reduce((total, dia) => total + dia.n, 0);
    const total = Object.values(visitas).reduce((a, b) => a + b, 0);

    $("resumen").innerHTML = [
        ["Hoy", visitas[hoy] || 0],
        ["Últimos 7 días", sumar(dias.slice(-7))],
        ["Últimos 30 días", sumar(dias)],
        ["Total", total],
    ]
        .map(([titulo, n]) => `<div><span>${titulo}</span><b>${formato(n)}</b></div>`)
        .join("");

    dibujarGrafica(dias);
    dibujarLista(visitas);
}

function dibujarGrafica(dias) {
    const mayor = Math.max(...dias.map((dia) => dia.n), 1);
    const potencia = 10 ** Math.floor(Math.log10(mayor / 3 || 1));
    const paso = Math.max(1, [1, 2, 5, 10].find((p) => p * potencia * 4 >= mayor) * potencia);
    const tope = Math.ceil((mayor * 1.05) / paso) * paso;
    const alto = (n) => (n / tope) * 100;

    let lineas = "";
    for (let n = 0; n <= tope; n += paso) {
        lineas += `<div class="linea" style="bottom:${alto(n)}%"><i>${formato(n)}</i></div>`;
    }
    $("lineas").innerHTML = lineas;

    // Solo llevan número el día más alto y hoy; los demás salen al tocar la barra.
    // Si ayer fue más alto, el de hoy no se pone: quedaría encima de esa barra
    const masAlto = dias.findLastIndex((dia) => dia.n === mayor);
    const hoyCabe = dias.at(-1).n >= dias.at(-2).n;
    $("barras").innerHTML = dias
        .map(({ clave, n }, i) => {
            const numero = n && (i === masAlto || (hoyCabe && i === dias.length - 1)) ? formato(n) : "";
            return `<div class="barra" tabindex="0" role="img" data-i="${i}" aria-label="${fechaLarga(clave)}: ${plural(n)}">${numero}<i style="height:${alto(n)}%"></i></div>`;
        })
        .join("");

    $("fechas").innerHTML = [0, 14, 29].map((i) => `<span>${fechaCorta(dias[i].clave)}</span>`).join("");

    diasDibujados = dias;
}

// Al pasar el mouse, tocar o llegar con el teclado a una barra sale su detalle
function mostrarGlobo(e) {
    const barra = e.target.closest(".barra");
    if (!barra) return;
    const { clave, n } = diasDibujados[barra.dataset.i];
    const globo = $("globo");
    globo.innerHTML = `<b>${plural(n)}</b>${fechaLarga(clave)}`;
    globo.hidden = false;

    const centro = barra.offsetLeft + barra.offsetWidth / 2 - globo.offsetWidth / 2;
    const maximo = $("barras").clientWidth - globo.offsetWidth;
    const encima = barra.querySelector("i").offsetHeight + 26;
    globo.style.left = Math.min(Math.max(centro, 0), maximo) + "px";
    globo.style.bottom = Math.min(encima, $("barras").clientHeight - 30) + "px";
}

const ocultarGlobo = () => ($("globo").hidden = true);
$("barras").addEventListener("pointerover", mostrarGlobo);
$("barras").addEventListener("focusin", mostrarGlobo);
$("barras").addEventListener("pointerleave", ocultarGlobo);
$("barras").addEventListener("focusout", ocultarGlobo);

function dibujarLista(visitas) {
    const claves = Object.keys(visitas).sort().reverse();
    $("lista").innerHTML = claves
        .slice(0, verTodos ? undefined : 30)
        .map((clave) => `<li><span>${fechaLarga(clave)}</span><b>${formato(visitas[clave])}</b></li>`)
        .join("");
    $("mas").hidden = verTodos || claves.length <= 30;
    $("mas").onclick = () => {
        verTodos = true;
        dibujarLista(visitas);
    };
}

//
//
// Entrar y salir
//
//
function mostrarEntrada(mensaje, boton) {
    $("mensaje").textContent = mensaje;
    $("entrar").textContent = boton;
    $("entrada").hidden = false;
    $("datos").hidden = true;
}

const erroresConocidos = {
    "auth/unauthorized-domain": "Falta autorizar esta dirección en Firebase (Authentication, Settings, Authorized domains).",
    "auth/operation-not-allowed": "Falta activar el acceso con Google en Firebase (Authentication, Sign-in method).",
    "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permítela e inténtalo otra vez.",
    "auth/network-request-failed": "No hay conexión. Revisa tu internet e inténtalo otra vez.",
};

$("entrar").addEventListener("click", async () => {
    $("error").textContent = "";
    $("entrar").disabled = true;
    try {
        const google = new GoogleAuthProvider();
        google.setCustomParameters({ prompt: "select_account" });
        await signInWithPopup(auth, google);
    } catch ({ code }) {
        const seCerro = code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request";
        if (!seCerro) {
            $("error").textContent = erroresConocidos[code] || `No se pudo entrar (${code}). Inténtalo otra vez.`;
        }
    }
    $("entrar").disabled = false;
});

$("salir").addEventListener("click", () => signOut(auth));

$("copiar").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("codigo").textContent);
    $("copiar").textContent = "Copiado";
    setTimeout(() => ($("copiar").textContent = "Copiar"), 2000);
});

onAuthStateChanged(auth, (usuario) => {
    dejarDeLeer?.();
    dejarDeLeer = null;
    $("resumen").innerHTML = $("barras").innerHTML = $("lista").innerHTML = "";
    $("cuenta").hidden = !usuario;
    $("codigo").textContent = usuario?.uid || "";

    if (!usuario) {
        mostrarEntrada("Solo la cuenta del dueño puede ver estos datos.", "Entrar con Google");
        return;
    }

    dejarDeLeer = onValue(
        ref(db, "visitas"),
        (datos) => {
            $("entrada").hidden = true;
            $("datos").hidden = false;
            mostrarDatos(datos.val() || {});
        },
        () => mostrarEntrada("Esta cuenta no tiene permiso para ver las visitas.", "Usar otra cuenta")
    );
});
