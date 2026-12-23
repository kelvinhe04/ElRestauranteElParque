import { menuItems } from "./menuData.js";
import { TEMPORADAS, temporadaDeHoy, dibujarGuirnalda } from "./temporadas.js";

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
    idioma: { en: "Change language", es: "Cambiar idioma" },
    tema: { en: "Switch light and dark", es: "Cambiar entre claro y oscuro" },
};

//
//
// Colores de fondo: cada categoría usa el color que ya tienen sus fotos
//
//
const coloresCategoria = {
    appetizers: { oscuro: "#12352f", claro: "#b4d3cc" },
    mains: { oscuro: "#3c2517", claro: "#ead3bf" },
    "sea foods": { oscuro: "#0e3045", claro: "#abcfe2" },
    soups: { oscuro: "#2f350f", claro: "#dfe690" },
    dessert: { oscuro: "#3b2713", claro: "#dcc3a2" },
    breakfasts: { oscuro: "#222c34", claro: "#d0d9df" },
    trays: { oscuro: "#402a11", claro: "#dfb988" },
};

const modo = () => (body.classList.contains("light-mode") ? "claro" : "oscuro");

function colorDeCategoria(indice) {
    const temporada = temporadaActiva();
    if (temporada) return TEMPORADAS[temporada].fondo[modo()][indice % 2];
    return (coloresCategoria[menuItems[indice].key] || coloresCategoria.mains)[modo()];
}

function colorDePortada(indice) {
    const temporada = temporadaActiva();
    if (temporada) return TEMPORADAS[temporada].fondo[modo()][TEMPORADAS[temporada].portada];
    return colorDeCategoria(indice);
}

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

function createMenuItem(item, categoria, indice) {
    const nombre = item.name[currentLang];
    const descripcion = item.description?.[currentLang] || "";

    // Móvil: una card por plato, con descripción, variantes y precio a la vista
    if (esMovil.matches) {
        return `
        <article class="menu-item">
            <img src="${item.image}" alt="${nombre}" loading="lazy">
            <div class="menu-item-content">
                <h3 class="nombre">${nombre}</h3>
                <p class="description">${descripcion}</p>
                ${detalleDePrecio(item, "h4")}
            </div>
        </article>`;
    }

    // Computadora: fila resumida que abre la ficha del plato
    return `
        <button class="menu-item" data-plato="${categoria},${indice}">
            <img src="${item.image}" alt="" loading="lazy">
            <span class="menu-item-content">
                <span class="nombre">${nombre}</span>
                <span class="resumen">${descripcion.replace(/<br\s*\/?>/g, " ")}</span>
                <span class="price">${precioCorto(item)}</span>
            </span>
        </button>`;
}

function renderMenu() {
    menuGrid.innerHTML = menuItems
        .map(
            (category, i) => `
        <section class="category-section" id="${category.key}">
            <div class="category-header">
                <h2>${category.category[currentLang].toLowerCase()}</h2>
                <p class="category-description">${category.description[currentLang]}</p>
            </div>
            <div class="menu-items ${category.items.length > 1 ? "dos-columnas" : ""}">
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
    ficha.style.setProperty("--fondo-ficha", colorDeCategoria(categoria));
    ficha.innerHTML = `
        <div class="ficha-hoja glass">
            <img src="${item.image}" alt="">
            <button class="ficha-cerrar glass toggle-btn" aria-label="${textos.cerrar[currentLang]}">
                <svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
            <div class="ficha-detalle">
                <h2 id="fichaNombre">${item.name[currentLang]}</h2>
                <p class="description">${item.description?.[currentLang] || ""}</p>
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
    "Wonton Soup",
    "Creole Shrimp with Fried Plantain",
    "Roast/Sweet and Sour Pork with Fries",
]
    .map((nombre) => {
        const categoria = menuItems.findIndex((c) => c.items.some((i) => i.name.en === nombre));
        if (categoria < 0) return null; // El plato ya no está en el menú
        return [categoria, menuItems[categoria].items.findIndex((i) => i.name.en === nombre)];
    })
    .filter(Boolean);
if (!platosDePortada.length) platosDePortada.push([0, 0]);

let platoActual = 0;

function mostrarPlatoDePortada(siguiente) {
    const anterior = heroPlato.querySelector("img")?.src;
    platoActual = siguiente % platosDePortada.length;
    const [categoria, indice] = platosDePortada[platoActual];
    const item = menuItems[categoria].items[indice];

    heroPlato.innerHTML = `
        <button class="tapa" data-plato="${categoria},${indice}">
            <img src="${item.image}" alt="">
            <span class="tapa-texto glass">
                <span class="nombre">${item.name[currentLang]}</span>
                <span class="price">${precioCorto(item)}</span>
            </span>
        </button>`;

    if (anterior && anterior !== heroPlato.querySelector("img").src) {
        const tapa = heroPlato.querySelector(".tapa");
        tapa.style.backgroundImage = `url("${anterior}")`;
        tapa.classList.add("cambia");
    }
}

setInterval(() => {
    const seVe = scrollY < innerHeight / 2 && !document.hidden && !ficha.open;
    if (!seVe || menosMovimiento.matches || heroPlato.contains(document.activeElement)) return;
    mostrarPlatoDePortada(platoActual + 1);
    actualizarScroll();
}, 5200);

//
//
// Fondo difuminado: sale de la foto del plato o de la categoría que se ve
//
//
const fondosListos = new Map();

// Reduce la foto a unos pocos píxeles y los suaviza; así pesa casi nada
function difuminar(src) {
    if (!fondosListos.has(src)) {
        fondosListos.set(
            src,
            new Promise((resolve, reject) => {
                const img = new Image();
                img.onerror = reject;
                img.onload = () => {
                    const [w, h] = [32, 24];
                    const chico = document.createElement("canvas");
                    chico.width = w;
                    chico.height = h;
                    const ctx = chico.getContext("2d", { willReadFrequently: true });
                    ctx.imageSmoothingQuality = "high";
                    ctx.drawImage(img, 0, 0, w, h);

                    const pixeles = ctx.getImageData(0, 0, w, h);
                    for (let vuelta = 0; vuelta < 3; vuelta++) {
                        const previo = pixeles.data.slice();
                        for (let y = 0; y < h; y++) {
                            for (let x = 0; x < w; x++) {
                                for (let canal = 0; canal < 3; canal++) {
                                    let suma = 0;
                                    for (let dy = -2; dy <= 2; dy++) {
                                        for (let dx = -2; dx <= 2; dx++) {
                                            const px = Math.min(w - 1, Math.max(0, x + dx));
                                            const py = Math.min(h - 1, Math.max(0, y + dy));
                                            suma += previo[(py * w + px) * 4 + canal];
                                        }
                                    }
                                    pixeles.data[(y * w + x) * 4 + canal] = suma / 25;
                                }
                            }
                        }
                    }
                    ctx.putImageData(pixeles, 0, 0);

                    const grande = document.createElement("canvas");
                    grande.width = w * 5;
                    grande.height = h * 5;
                    const ctxGrande = grande.getContext("2d");
                    ctxGrande.imageSmoothingQuality = "high";
                    ctxGrande.drawImage(chico, 0, 0, grande.width, grande.height);
                    resolve(grande.toDataURL("image/png"));
                };
                img.src = src;
            })
        );
    }
    return fondosListos.get(src);
}

const capas = [...document.querySelectorAll(".ambiente i")];
let fondoActual = null;

function cambiarFondo(src, color) {
    body.style.setProperty("--fondo", color);
    if (src === fondoActual) return;
    fondoActual = src;

    difuminar(src)
        .then((fondo) => {
            if (src !== fondoActual) return; // Ya se pasó a otra categoría
            capas.reverse();
            const [nueva, vieja] = capas;
            nueva.style.backgroundImage = `url("${fondo}")`;
            nueva.style.zIndex = 1;
            nueva.style.opacity = 1;
            vieja.style.zIndex = 0;
            vieja.style.opacity = 0;
        })
        .catch(() => {
            // Si la foto falla queda el color de la categoría
        });
}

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
let lastScrollY = window.scrollY;

function actualizarScroll() {
    const secciones = [...menuGrid.querySelectorAll(".category-section")];
    const alto = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${alto > 0 ? scrollY / alto : 0})`;

    if (Math.abs(scrollY - lastScrollY) > 6) {
        body.classList.toggle("subiendo", scrollY < lastScrollY);
        lastScrollY = scrollY;
    }

    // Categoría activa: la última que ya pasó de la mitad superior de la pantalla
    let actual = 0;
    secciones.forEach((seccion, i) => {
        if (seccion.getBoundingClientRect().top < innerHeight * 0.42) actual = i;
    });

    const portada = document.getElementById("welcome").getBoundingClientRect();
    const enPortada = portada.bottom > innerHeight * 0.55;
    body.classList.toggle("en-menu", !enPortada);
    updateActiveButton(menuItems[actual].key);

    if (enPortada) {
        const [categoria, indice] = platosDePortada[platoActual];
        cambiarFondo(menuItems[categoria].items[indice].image, colorDePortada(categoria));
    } else {
        cambiarFondo(menuItems[actual].items[0].image, colorDeCategoria(actual));
    }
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
mostrarPlatoDePortada(0);
actualizarScroll();
document.fonts?.ready.then(moverIndicador);

document.getElementById("year").textContent = new Date().toLocaleString("en-US", {
    timeZone: "America/Panama",
    year: "numeric",
});
