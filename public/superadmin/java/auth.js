import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

// Configuración de los servicios de Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export async function iniciarSesion(email, password) {
    // Intenta iniciar sesión con Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    // Muestra el UID obtenido para depuración
    console.log("UID que estoy buscando en Firestore:", user.uid);
    // Busca el perfil del usuario en la colección 'usuarios'
    const docRef = doc(db, "usuarios", user.uid);
    const docSnap = await getDoc(docRef);
    // Verifica la existencia del documento en Firestore
    if (!docSnap.exists()) {
        throw new Error("El usuario no existe en la base de datos.");
    }
    // Obtiene datos y verifica que el usuario esté activo
    const data = docSnap.data();
    console.log("Datos encontrados en Firestore:", data);
    if (data.estado !== "activo") {
        throw new Error("Usuario inactivo.");
    }
    // Guarda el rol en localStorage para control de rutas
    try { 
        localStorage.setItem("userRole", data.rol); 
    } catch(e) {
        console.warn("No se pudo guardar en localStorage.");
    }
    return data.rol;
}