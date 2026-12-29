import { menuItems } from "./menuData.js";
import { TEMPORADAS, temporadaDeHoy, dibujarGuirnalda } from "./temporadas.js";
import { ponerParticulas } from "./particulas.js";

const body = document.body;
const menuGrid = document.getElementById("menuGrid");
const heroPlato = document.getElementById("heroPlato");
const categoryFilter = document.querySelector(".category-filter");
const langToggle = document.getElementById("langToggle");
const themeToggle = document.getElementById("themeToggle");
const seasonToggle = document.getElementById("seasonToggle");
const scrollToTopBtn = document.getElementById("scrollToTop");
const progressBar = document.getElementById("progressBar");
const ficha = document.getElementById("ficha");
const escena = document.getElementById("escena");

const esMovil = matchMedia("(max-width: 759px)");
const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

let currentLang = "en"; // Idioma por defecto

//
//
// Textos en los dos idiomas
//
//
const heroContent = {
    title: {
        en: "Welcome to our Restaurant",
        es: "Bienvenido a nuestro Restaurante",
    },
    openingHours: {
        en: "Open: Mon - Sun <br />9:30 a.m. - 8:00 p.m. <br /><strong> Wed: 9:30 a.m. - 4:00 p.m.</strong>",
        es: "Abierto: Lun - Dom <br />9:30 a.m. - 8:00 p.m. <br /><strong> Mié: 9:30 a.m. - 4:00 p.m.</strong>",
    },
    viewMenuButton: {
        en: "View Menu",
        es: "Ver Menú",
    },
};

const filterTranslations = {
    appetizers: { en: "Appetizers", es: "Entradas" },
    mains: { en: "Mains", es: "Principales" },
    "sea foods": { en: "Sea foods", es: "Mariscos" },
    soups: { en: "Soups", es: "Sopas" },
    dessert: { en: "Dessert", es: "Postre" },
    breakfasts: { en: "Breakfasts", es: "Desayunos" },
    trays: { en: "Trays", es: "Bandejas" },
};

const textos = {
    variantes: { en: "Variants", es: "Variantes" },
    desde: { en: "From", es: "Desde" },
    cerrar: { en: "Close", es: "Cerrar" },
    subir: { en: "Back to top", es: "Volver arriba" },
    llamar: { en: "Call 240-8202", es: "Llamar al 240-8202" },
    credito: { en: "Design and development:", es: "Diseño y desarrollo:" },
    idioma: { en: "Change language", es: "Cambiar idioma" },
    tema: { en: "Switch light and dark", es: "Cambiar entre claro y oscuro" },
};

//
//
// Temporadas: se activan por fecha y cada quien puede apagarlas
//
//
const temporadaHoy = temporadaDeHoy();
let temporadaEncendida = true;
try {
    temporadaEncendida = localStorage.getItem("temporada") !== "no";
} catch {
    // Navegación privada: se queda encendida
}

const temporadaActiva = () => (temporadaEncendida ? temporadaHoy : null);

function actualizarTemporada() {
    const activa = temporadaActiva();

    Object.keys(TEMPORADAS).forEach((clave) => body.classList.toggle(clave, clave === activa));
    body.classList.toggle("fiesta", !!activa);
    document.getElementById("guirnalda").innerHTML = activa ? dibujarGuirnalda(activa) : "";
    escena.innerHTML = activa ? `<span>${TEMPORADAS[activa].saludo[currentLang]}</span>` : "";
    ponerParticulas(activa || "casa");

    // Fuera de temporada el switch no se muestra
    seasonToggle.hidden = !temporadaHoy;
    if (!temporadaHoy) return;
    const { nombre, icono } = TEMPORADAS[temporadaHoy];
    seasonToggle.setAttribute("aria-checked", String(temporadaEncendida));
    seasonToggle.setAttribute("aria-label", nombre[currentLang]);
    seasonToggle.querySelector(".season-icon").innerHTML = icono;
    seasonToggle.querySelector(".season-name").textContent = nombre[currentLang];
}

//
//
// Cargar todos los platos del menú
//
//
const numero = (precio) => parseFloat(precio.replace(/[^\d.]/g, ""));

// Precio corto: si las variantes cuestan distinto muestra "Desde" y el menor
function precioCorto(item) {
    if (!item.variants) return item.price;
    const precios = item.variants.map((variant) => variant.price);
    const menor = precios.reduce((a, b) => (numero(b) < numero(a) ? b : a));
    return precios.every((precio) => precio === menor)
        ? menor
        : `<small>${textos.desde[currentLang]}</small> ${menor}`;
}

function detalleDePrecio(item, titulo) {
    if (!item.variants) return `<p class="price">${item.price}</p>`;
    return `
        <${titulo} class="variants-title">${textos.variantes[currentLang]}</${titulo}>
        <ul class="variants">
            ${item.variants
                .map(
                    (variant) =>
                        `<li>${variant.name[currentLang]} <span class="price">${variant.price}</span></li>`
                )
                .join("")}
        </ul>`;
}

// En los datos, lo que va después de un salto (<br>) es una nota aparte
function partesDeDescripcion(item) {
    const [texto, ...notas] = (item.description?.[currentLang] || "").split(/(?:\s*<br\s*\/?>\s*)+/);
    return { texto, notas: notas.filter(Boolean) };
}

function descripcionCompleta(item) {
    const { texto, notas } = partesDeDescripcion(item);
    const lista = notas.map((nota) => `<li>${nota}</li>`).join("");
    return `<p class="description">${texto}</p>${lista && `<ul class="notas">${lista}</ul>`}`;
}

function createMenuItem(item, categoria, indice) {
    const nombre = item.name[currentLang];
    const sello = precioCorto(item);

    // Móvil: una card por plato, con descripción, variantes y precio a la vista
    if (esMovil.matches) {
        return `
        <article class="menu-item">
            <img src="${item.image}" alt="${nombre}" loading="lazy" decoding="async">
            <h3 class="nombre">${nombre}</h3>
            ${descripcionCompleta(item)}
            ${item.variants ? detalleDePrecio(item, "h4") : ""}
            <p class="sello">${sello}</p>
        </article>`;
    }

    // Computadora: card resumida que abre la ficha del plato
    return `
        <button class="menu-item" data-plato="${categoria},${indice}">
            <img src="${item.image}" alt="" loading="lazy" decoding="async">
            <span class="nombre">${nombre}</span>
            <span class="resumen">${partesDeDescripcion(item).texto}</span>
            <span class="sello">${sello}</span>
        </button>`;
}

function renderMenu() {
    menuGrid.innerHTML = menuItems
        .map(
            (category, i) => `
        <section class="category-section" id="${category.key}">
            <div class="category-header">
                <img class="category-icon" src="img/categorias/${category.key.replace(" ", "-")}.svg" alt="" width="80" height="80" loading="lazy">
                <h2>${category.category[currentLang].toLowerCase()}</h2>
                <p class="category-description">${category.description[currentLang]}</p>
            </div>
            <div class="menu-items">
                ${category.items.map((item, j) => createMenuItem(item, i, j)).join("")}
            </div>
        </section>`
        )
        .join("");
}

// Vuelve a dibujar el menú sin que la persona pierda el plato que estaba viendo
function renderMenuEnElMismoLugar() {
    const platos = [...menuGrid.querySelectorAll(".menu-item")];
    const indice = platos.findIndex((plato) => plato.getBoundingClientRect().bottom > 0);
    const enPortada = scrollY < innerHeight / 2;
    const antes = platos[indice]?.getBoundingClientRect().top;

    renderMenu();

    if (enPortada || antes === undefined) return;
    const ahora = menuGrid.querySelectorAll(".menu-item")[indice].getBoundingClientRect().top;
    scrollBy({ top: ahora - antes, behavior: "instant" });
}

//
//
// Ficha con el detalle del plato
//
//
function abrirFicha(categoria, indice) {
    const item = menuItems[categoria].items[indice];
    ficha.innerHTML = `
        <div class="ficha-hoja glass">
            <img src="${item.image}" alt="">
            <button class="ficha-cerrar glass toggle-btn" aria-label="${textos.cerrar[currentLang]}">
                <svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
            <div class="ficha-detalle">
                <h2 id="fichaNombre">${item.name[currentLang]}</h2>
                ${descripcionCompleta(item)}
                ${detalleDePrecio(item, "h3")}
            </div>
        </div>`;
    ficha.showModal();
}

ficha.addEventListener("click", (e) => {
    if (e.target === ficha || e.target.closest(".ficha-cerrar")) ficha.close();
});

document.querySelector("main").addEventListener("click", (e) => {
    const plato = e.target.closest("[data-plato]");
    if (plato) abrirFicha(...plato.dataset.plato.split(",").map(Number));
});

//
//
// Portada: platos que van rotando (se buscan por su nombre en inglés)
//
//
const platosDePortada = [
    "An Full Order of Fried Rice",
    "Fried Snapper with Salad",
    "Shrimp with Vegetables",
    "Sweet & Sour Chicken",
    "Half Order of Chow Mein",
    "Breaded Pork Chop with Fries",
]
    .map((nombre) => {
        const categoria = menuItems.findIndex((c) => c.items.some((i) => i.name.en === nombre));
        if (categoria < 0) return null; // El plato ya no está en el menú
        return [categoria, menuItems[categoria].items.findIndex((i) => i.name.en === nombre)];
    })
    .filter(Boolean);
if (!platosDePortada.length) platosDePortada.push([0, 0]);

heroPlato.innerHTML = '<button class="tapa"></button>';
const tapa = heroPlato.firstElementChild;
let platoActual = 0;

function fotoDePortada(numero) {
    const [categoria, indice] = platosDePortada[numero];
    const foto = new Image();
    foto.alt = "";
    foto.src = menuItems[categoria].items[indice].image;
    return foto;
}

// Con "suave", el plato nuevo se funde con el anterior; sin él, se cambia al momento.
// Sin foto nueva se queda la que está y solo cambian los textos (al cambiar de idioma)
function mostrarPlatoDePortada(numero, foto = tapa.querySelector("img:not(.sale)"), suave = false) {
    platoActual = numero;
    const [categoria, indice] = platosDePortada[numero];
    const item = menuItems[categoria].items[indice];

    tapa.querySelectorAll(".sale").forEach((resto) => resto.remove());
    const anteriores = [...tapa.children].filter((elemento) => elemento !== foto);
    tapa.dataset.plato = `${categoria},${indice}`;
    if (!foto.isConnected) tapa.append(foto);
    tapa.insertAdjacentHTML(
        "beforeend",
        `<span class="tapa-precio">${precioCorto(item)}</span>
        <span class="tapa-nombre">${item.name[currentLang]}</span>`
    );
    cenirLetrero();

    for (const anterior of anteriores) {
        if (!suave) {
            anterior.remove();
            continue;
        }
        anterior.classList.remove("llega");
        anterior.classList.add("sale");
        anterior.addEventListener("animationend", () => anterior.remove());
    }
    if (suave) tapa.querySelectorAll(":scope > :not(.sale)").forEach((nuevo) => nuevo.classList.add("llega"));
}

// Si el nombre baja a dos líneas, el letrero se encoge hasta el ancho del texto
function cenirLetrero() {
    const letrero = tapa.querySelector(".tapa-nombre:not(.sale)");
    const texto = document.createRange();
    letrero.style.width = "";
    texto.selectNodeContents(letrero);
    letrero.style.width = `${Math.ceil(texto.getBoundingClientRect().width) + 41}px`;
}

document.fonts.ready.then(cenirLetrero);
addEventListener("resize", cenirLetrero);

// La foto que sigue se baja y se prepara antes de su turno: así, en el teléfono,
// ya está lista cuando empieza el cambio y no aparece de golpe
let siguiente = null;

function prepararSiguiente() {
    const numero = (platoActual + 1) % platosDePortada.length;
    const foto = fotoDePortada(numero);
    siguiente = { numero, foto, lista: false };
    const esta = siguiente;
    foto.decode().then(
        () => (esta.lista = true),
        () => siguiente === esta && (siguiente = null) // Falló la descarga: se intenta en el próximo turno
    );
}

setInterval(() => {
    const seVe = scrollY < innerHeight / 2 && !document.hidden && !ficha.open;
    if (!seVe || menosMovimiento.matches || heroPlato.contains(document.activeElement)) return;
    if (!siguiente) prepararSiguiente();
    if (!siguiente.lista) return;
    mostrarPlatoDePortada(siguiente.numero, siguiente.foto, true);
    prepararSiguiente();
    actualizarScroll();
}, 2800);

//
//
// Barra de categorías
//
//
function updateFilterButtons() {
    categoryFilter.innerHTML =
        '<i class="indicador"></i>' +
        menuItems
            .map(({ key, category }) => {
                const nombre = (filterTranslations[key] || category)[currentLang];
                return `<button class="filter-btn" data-category="${key}">${nombre}</button>`;
            })
            .join("");
}

function updateActiveButton(currentId) {
    const btn = [...categoryFilter.querySelectorAll(".filter-btn")].find(
        (b) => b.dataset.category === currentId
    );
    if (btn.classList.contains("active")) return;

    categoryFilter.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.toggleAttribute("aria-current", b === btn);
    });
    moverIndicador();
    categoryFilter.scrollTo({
        left: btn.offsetLeft - (categoryFilter.clientWidth - btn.offsetWidth) / 2,
        behavior: menosMovimiento.matches ? "instant" : "smooth",
    });
}

function moverIndicador() {
    const btn = categoryFilter.querySelector(".filter-btn.active");
    if (!btn) return;
    const indicador = categoryFilter.querySelector(".indicador");
    indicador.style.width = btn.offsetWidth + "px";
    indicador.style.transform = `translateX(${btn.offsetLeft}px)`;
}

categoryFilter.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (btn) document.getElementById(btn.dataset.category).scrollIntoView();
});

//
//
// Todo lo que depende del scroll
//
//
function actualizarScroll() {
    const secciones = [...menuGrid.querySelectorAll(".category-section")];
    const alto = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${alto > 0 ? scrollY / alto : 0})`;

    // Categoría activa: la última que ya pasó de la mitad superior de la pantalla
    let actual = 0;
    secciones.forEach((seccion, i) => {
        if (seccion.getBoundingClientRect().top < innerHeight * 0.42) actual = i;
    });

    const portada = document.getElementById("welcome").getBoundingClientRect();
    const enPortada = portada.bottom > innerHeight * 0.55;
    body.classList.toggle("en-menu", !enPortada);
    updateActiveButton(menuItems[actual].key);
}

let pendiente = false;
window.addEventListener(
    "scroll",
    () => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => {
            pendiente = false;
            actualizarScroll();
        });
    },
    { passive: true }
);

window.addEventListener("resize", () => {
    moverIndicador();
    actualizarScroll();
});

scrollToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0 }));

//
//
// Botones de idioma, tema y temporada
//
//
function actualizarTextos() {
    document.documentElement.lang = currentLang;
    document.querySelector(".hero-content h1").textContent = heroContent.title[currentLang];
    document.querySelector(".opening-hours p").innerHTML = heroContent.openingHours[currentLang];
    document.querySelector(".view-menu-btn").textContent = heroContent.viewMenuButton[currentLang];
    langToggle.querySelector("span").textContent = currentLang.toUpperCase();
    langToggle.setAttribute("aria-label", textos.idioma[currentLang]);
    themeToggle.setAttribute("aria-label", textos.tema[currentLang]);
    scrollToTopBtn.setAttribute("aria-label", textos.subir[currentLang]);
    document.querySelectorAll("[data-llamar]").forEach((enlace) => enlace.setAttribute("aria-label", textos.llamar[currentLang]));
    document.querySelector(".credito span").textContent = textos.credito[currentLang];
}

langToggle.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "es" : "en";
    actualizarTextos();
    actualizarTemporada();
    updateFilterButtons();
    renderMenuEnElMismoLugar();
    mostrarPlatoDePortada(platoActual);
    actualizarScroll();
});

themeToggle.addEventListener("click", () => {
    body.classList.toggle("light-mode");
    ponerParticulas(temporadaActiva());
    actualizarScroll();
});

seasonToggle.addEventListener("click", () => {
    temporadaEncendida = !temporadaEncendida;
    try {
        localStorage.setItem("temporada", temporadaEncendida ? "si" : "no");
    } catch {
        // Navegación privada: dura solo esta visita
    }
    actualizarTemporada();
    actualizarScroll();
});

// Al girar el teléfono o cambiar el tamaño se pasa de cards a lista
esMovil.addEventListener("change", () => {
    if (ficha.open) ficha.close();
    renderMenuEnElMismoLugar();
    actualizarScroll();
});

//
//
//  Inicialización
//
//
actualizarTextos();
actualizarTemporada();
updateFilterButtons();
renderMenu();
mostrarPlatoDePortada(0, fotoDePortada(0));
if (!menosMovimiento.matches) prepararSiguiente();
actualizarScroll();
document.fonts?.ready.then(moverIndicador);

document.getElementById("year").textContent = new Date().toLocaleString("en-US", {
    timeZone: "America/Panama",
    year: "numeric",
});
