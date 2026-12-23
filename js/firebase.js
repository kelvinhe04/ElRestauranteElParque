import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

// Estos datos son públicos por diseño: quién puede leer o escribir lo deciden
// las reglas de Firebase (ver database.rules.json).
const firebaseConfig = {
    apiKey: "AIzaSyBzFeSriMLjxf-bx2NLi5KpzgEEKPGo0fQ",
    authDomain: "contadorvisitas-77017.firebaseapp.com",
    databaseURL: "https://contadorvisitas-77017-default-rtdb.firebaseio.com",
    projectId: "contadorvisitas-77017",
    storageBucket: "contadorvisitas-77017.appspot.com",
    messagingSenderId: "916356938625",
    appId: "1:916356938625:web:9d09f8177a290cca51c680",
};

// El menú y la página de visitas usan nombres distintos para que la sesión
// del dueño no se mezcle con la sesión anónima de los clientes.
export function conectar(nombre) {
    const app = initializeApp(firebaseConfig, nombre);
    return { db: getDatabase(app), auth: getAuth(app) };
}

// Fecha de hoy en Panamá, en formato YYYY-MM-DD
export const fechaDeHoy = () =>
    new Date().toLocaleDateString("sv-SE", { timeZone: "America/Panama" });
