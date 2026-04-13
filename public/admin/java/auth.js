// Se cargan los módulos principales de Firebase App, Auth y Firestore
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
    getFirestore, 
    doc, 
    getDoc, 
    collection, 
    addDoc, 
    serverTimestamp,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./config.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
// Inicialización de la App de Firebase y servicios
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export const storage = getStorage(app);
export { auth, db };
//Inicio de sesion y validación de roles para acceso al panel de administración
const loginBtn = document.getElementById("loginBtn");
const errorDiv = document.getElementById("loginError");
if (loginBtn) {
    // Escucha el evento click para validar credenciales y roles
    loginBtn.addEventListener("click", async () => {
        const email = document.getElementById("email").value.trim();
        const pass = document.getElementById("password").value.trim();
        errorDiv.textContent = "";
        errorDiv.style.display = "none";
        // Validación de campos vacíos
        if (!email || !pass) {
            showError("Completa todos los campos.");
            return;
        }
        try {
            // Intento de autenticación con Firebase Auth
            const userCredential = await signInWithEmailAndPassword(auth, email, pass);
            const user = userCredential.user;
            // Verificación si es una tienda
            const tiendaSnap = await getDoc(doc(db, "tiendas", user.uid));
            if (tiendaSnap.exists()) {
                const data = tiendaSnap.data();
                if (data.estado !== "activa") {
                    showError("Cuenta de tienda inactiva.");
                    await signOut(auth);
                    return;
                }
                window.location.href = "dashboard.html";
                return;
            }
            // Verificación del usuario
            const usuarioSnap = await getDoc(doc(db, "usuarios", user.uid));
            if (usuarioSnap.exists()) {
                const data = usuarioSnap.data();
                if (data.estado !== "activo") {
                    showError("Usuario inactivo.");
                    await signOut(auth);
                    return;
                }
                if (data.rol === "superadmin") {
                    window.location.href = "dashboard_superadmin.html";
                    return;
                }
                showError("No tienes permisos.");
                await signOut(auth);
                return;
            }
            // Si el UID no existe en ninguna de las dos colecciones
            showError("Usuario no registrado en el sistema.");
            await signOut(auth);
        } catch (error) {
            showError("Correo o contraseña incorrectos.");
        }
    });
}
// Función auxiliar para mostrar errores visuales en el login
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
}
//Solicitud de la tienda
// Muestra mensajes de feedback en el formulario de solicitud
function mostrarMensaje(texto) {
    const caja = document.getElementById("solicitudMensaje");
    caja.style.display = "block";
    caja.innerText = texto;
}