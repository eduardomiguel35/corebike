const { onDocumentUpdated, onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

admin.initializeApp();

/* =====================================================
🔔 NOTIFICACIÓN CUANDO CAMBIA EL ESTADO DEL SERVICIO
===================================================== */
exports.notificarCambio = onDocumentUpdated(
  "ordenes_servicios/{id}",
  async (event) => {

    const before = event.data.before.data();
    const after = event.data.after.data();

    // Solo si cambia el estado
    if (before.estado === after.estado) return;

    const estado = after.estado;

    // 🔥 IGNORAR ARCHIVADO
    if (estado === "archivado") return;

    const idCliente = after.id_cliente;

    if (!idCliente) return;

    // Buscar usuario
    const userDoc = await admin.firestore()
      .collection("usuarios")
      .doc(idCliente)
      .get();

    if (!userDoc.exists) return;

    const token = userDoc.data().fcmToken;

    console.log("TOKEN:", token);

    if (!token) return;

    let titulo = "Actualización de tu bici";
    let cuerpo = `Estado: ${estado}`;

    if (estado === "finalizado") {
      titulo = "¡Bici lista!";
      cuerpo = "Tu mantenimiento ha terminado, ya puedes pasar por ella.";
    }

    if (estado === "en_reparacion") {
      titulo = "Tu bici en reparación";
      cuerpo = "Tu bicicleta ya está en proceso.";
    }

    if (estado === "pendiente_de_recepcion") {
      titulo = "Cita confirmada";
      cuerpo = "Tu bicicleta ya tiene un espacio agendado.";
    }

    // Enviar notificación
    await admin.messaging().send({
      token: token,
      notification: {
        title: titulo,
        body: cuerpo
      }
    });

    console.log("✅ Notificación enviada");
  }
);


/* =====================================================
🔔 NOTIFICACIÓN CUANDO EL TALLER RESPONDE SOLICITUD
===================================================== */
exports.notificarPropuesta = onDocumentCreated(
  "propuestas_servicio/{id}",
  async (event) => {

    const data = event.data.data();

    const idCliente = data.id_cliente;

    if (!idCliente) return;

    // Buscar usuario
    const userDoc = await admin.firestore()
      .collection("usuarios")
      .doc(idCliente)
      .get();

    if (!userDoc.exists) return;

    const token = userDoc.data().fcmToken;

    console.log("TOKEN PROPUESTA:", token);

    if (!token) return;

    // Enviar notificación
    await admin.messaging().send({
      token: token,
      notification: {
        title: "¡Taller respondió!",
        body: "Tienes una nueva propuesta de servicio por revisar."
      }
    });

    console.log("✅ Notificación de propuesta enviada");
  }
);