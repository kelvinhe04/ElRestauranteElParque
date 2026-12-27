// Página privada: solo la cuenta del dueño recibe los datos (lo decide Firebase).
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";
import {
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { conectar, fechaDeHoy } from "/js/firebase.js";
import { TEMPORADAS, temporadaDeHoy, dibujarGuirnalda } from "/js/temporadas.js";
import { ponerParticulas } from "/js/particulas.js";

const { db, auth } = conectar("visitas");
const $ = (id) => document.getElementById(id);
const formato = (n) => n.toLocaleString("en-US");
const plural = (n) => `${formato(n)} ${n === 1 ? "visita" : "visitas"}`;

let mesVisto = null;
let dejarDeLeer = null;
let diasDibujados = [];

//
//
// Temporada: la misma del menú. El botón vale para las dos páginas en este navegador
//
//
const temporadaHoy = temporadaDeHoy();
const botonesTemporada = document.querySelectorAll(".season-toggle");
let temporadaEncendida = true;
try {
    temporadaEncendida = localStorage.getItem("temporada") !== "no";
} catch {
    // Navegación privada: se queda encendida
}

function actualizarTemporada() {
    const activa = temporadaEncendida ? temporadaHoy : null;
    if (temporadaHoy) document.body.classList.toggle(temporadaHoy, !!activa);
    document.body.classList.toggle("fiesta", !!activa);
    $("guirnalda").innerHTML = activa ? dibujarGuirnalda(activa) : "";
    ponerParticulas(activa || "casa");
    botonesTemporada.forEach((boton) => boton.setAttribute("aria-checked", String(temporadaEncendida)));
}

// Fuera de temporada el botón no se muestra
if (temporadaHoy) {
    const { nombre, icono } = TEMPORADAS[temporadaHoy];
    botonesTemporada.forEach((boton) => {
        boton.hidden = false;
        boton.setAttribute("aria-label", nombre.es);
        boton.querySelector(".season-icon").innerHTML = icono;
        boton.querySelector(".season-name").textContent = nombre.es;
        boton.addEventListener("click", () => {
            temporadaEncendida = !temporadaEncendida;
            try {
                localStorage.setItem("temporada", temporadaEncendida ? "si" : "no");
            } catch {
                // Navegación privada: dura solo esta visita
            }
            actualizarTemporada();
        });
    });
}
actualizarTemporada();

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

function enTexto(clave, partes) {
    const texto = aFecha(clave).toLocaleDateString("es", { timeZone: "UTC", ...partes });
    return texto[0].toUpperCase() + texto.slice(1);
}

const fechaLarga = (clave) =>
    enTexto(clave, {
        weekday: "long",
        day: "numeric",
        month: "long",
        ...(clave.slice(0, 4) !== fechaDeHoy().slice(0, 4) && { year: "numeric" }),
    });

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
    dibujarMejores(visitas);
    dibujarCalendario(visitas);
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

// Si dos días empatan, va primero el más reciente
function dibujarMejores(visitas) {
    $("mejores").innerHTML = Object.entries(visitas)
        .filter(([, n]) => n > 0)
        .sort(([claveA, a], [claveB, b]) => b - a || claveB.localeCompare(claveA))
        .slice(0, 5)
        .map(([clave, n]) => {
            const fecha = enTexto(clave, { day: "numeric", month: "long", year: "numeric" });
            const diaSemana = enTexto(clave, { weekday: "long" });
            return `<li><span>${fecha}<small>${diaSemana}</small></span><b>${formato(n)}</b></li>`;
        })
        .join("");
}

// Un mes a la vez, con una semana en cada fila
function dibujarCalendario(visitas) {
    const hoy = fechaDeHoy();
    const primerDia = [hoy, ...Object.keys(visitas)].sort()[0];

    // Del mes actual hacia atrás, hasta el primero que tiene visitas
    const meses = [];
    for (let m = hoy.slice(0, 7); m >= primerDia.slice(0, 7); m = restarDias(m + "-01", 1).slice(0, 7)) {
        meses.push(m);
    }
    const i = Math.max(0, meses.indexOf(mesVisto));
    const mes = meses[i];
    const cambiarMes = (otro) => {
        mesVisto = otro;
        dibujarCalendario(visitas);
    };

    $("mes").innerHTML = meses
        .map((m) => `<option value="${m}">${enTexto(m + "-01", { month: "long" })} ${m.slice(0, 4)}</option>`)
        .join("");
    $("mes").value = mes;
    $("mes").onchange = () => cambiarMes($("mes").value);
    $("mesAntes").disabled = i === meses.length - 1;
    $("mesAntes").onclick = () => cambiarMes(meses[i + 1]);
    $("mesDespues").disabled = i === 0;
    $("mesDespues").onclick = () => cambiarMes(meses[i - 1]);

    const cuantos = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5), 0)).getUTCDate();
    const dias = Array.from({ length: cuantos }, (_, d) => {
        const clave = `${mes}-${String(d + 1).padStart(2, "0")}`;
        return { clave, n: visitas[clave] || 0 };
    });
    const mayor = Math.max(...dias.map((dia) => dia.n), 1);
    const total = dias.reduce((suma, dia) => suma + dia.n, 0);
    $("totalMes").textContent = `${plural(total)} en el mes. En cada cuadro, arriba va el día y abajo sus visitas.`;

    const celdas = Array(aFecha(mes + "-01").getUTCDay()).fill("<td></td>");
    dias.forEach(({ clave, n }, d) => {
        // Antes de empezar a contar y después de hoy no hay dato: solo sale el día
        const sinDato = clave < primerDia || (clave > hoy && !n);
        celdas.push(
            sinDato
                ? `<td class="sin-dato"><span>${d + 1}</span></td>`
                : `<td class="dia${clave === hoy ? " hoy" : ""}" aria-label="${fechaLarga(clave)}: ${plural(n)}"><span>${d + 1}</span><b>${formato(n)}</b><i style="width:${(n / mayor) * 100}%"></i></td>`
        );
    });
    while (celdas.length % 7) celdas.push("<td></td>");

    let semanas = "";
    for (let s = 0; s < celdas.length; s += 7) semanas += `<tr>${celdas.slice(s, s + 7).join("")}</tr>`;
    $("semanas").innerHTML = semanas;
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
    mesVisto = null;
    ["resumen", "barras", "mejores", "mes", "totalMes", "semanas"].forEach((id) => ($(id).innerHTML = ""));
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
