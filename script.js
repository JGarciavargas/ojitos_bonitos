/* Cartas publicadas que se muestran al abrir la página. */
const initialLetters = [
  {
    id: "carta-inicial",
    title: "cada que estoy contigo, me siento en casa",
    message: "¿sabes algo? aveces me preguntaba que se sentia ser amado realmente por una persona, para mi era algo inconsevible algo incomprensible, pero eso cambio desde que te conoci, desde que comenze a hablar contigo sabia que queria estar contigo y no me arrepiento porque cada que estoy contigo me siento muy muy feliz.\n\nEspero de todo corazon estarte haciendo feliz, se que aveces no soy el mejor o perfecto como quisiera, pero algo puedo jurarte, hago lo que jamas hice por nadie.",
    signature: "Con todo mi caliño -Alex",
    createdAt: "2026-01-01T12:00:00.000Z"
  }
];

/* Fotos y textos que forman la galería. */
const memories = [
  { image: "IMG/foto_1.jpeg", title: "mi dia favorito", detail: "De esos que quiero repetir" },
  { image: "IMG/foto_2.jpeg", title: "Nuestra primera fiesta", detail: "no olvidare lo espontaneo que fue jaja" },
  { image: "IMG/foto_3.jpeg", title: "el comienzo de todo", detail: "el dia que inicio todo" },
  { image: "IMG/foto_4.jpeg", title: "ojos que ipnotizan", detail: "de mis favoritas" },
  { image: "IMG/foto_5.jpeg", title: "un recuerdo especial", detail: "jaja las caras ame" }
];

/* Vista previa: cambia a true para mostrar el aviso sin modificar el calendario. */
const PREVIEW_ANNIVERSARY_BANNER = false;

/* Configuración compartida por el formulario y sus ventanas. */
const whatsappNumber = "524793457847";
const adminEmail = "thesilvergaming1204@gmail.com";
const form = document.getElementById("letter-form");
const formStatus = document.getElementById("form-status");
const messageInput = document.getElementById("letter-message");
const messageCount = document.getElementById("message-count");
const letterDialog = document.getElementById("letter-dialog");
const photoDialog = document.getElementById("photo-dialog");
const anniversaryDialog = document.getElementById("anniversary-dialog");
const anniversaryCountdown = document.getElementById("anniversary-countdown");
const anniversaryLettersLink = document.getElementById("anniversary-letters-link");
/* Inicio de la relación: marca desde cuándo cuentan los aniversarios mensuales. */
const relationshipStartDate = new Date(2026, 10, 5);
const fallbackImage = new URL("IMG/z_default_image.jpeg", document.baseURI).href;
let promptedAnniversaryDate = "";

/* Selector de tema: mantiene sincronizados el fondo, el botón y el color del navegador. */
document.querySelectorAll("[data-mode-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.modeChoice;
    document.body.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]').content =
      mode === "amor" ? "#050505" : "#ffffff";
    document.querySelectorAll("[data-mode-choice]").forEach((choice) => {
      const isActive = choice === button;
      choice.classList.toggle("is-active", isActive);
      choice.setAttribute("aria-pressed", String(isActive));
    });
  });
});

/* Estado del formulario: comunica confirmaciones y errores de envío. */
function showStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", isError);
}

/* Galería: crea tarjetas accesibles, con carga diferida y visor de fotos. */
function createMemoryCard(memory, index) {
  const article = document.createElement("article");
  article.className = "memory-card";

  const photoButton = document.createElement("button");
  photoButton.className = "memory-photo-button";
  photoButton.type = "button";
  photoButton.setAttribute("aria-label", `Ampliar foto: ${memory.title}`);

  const image = document.createElement("img");
  image.src = memory.image;
  image.alt = memory.title;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    if (image.src !== fallbackImage) image.src = fallbackImage;
  });
  photoButton.append(image);
  photoButton.addEventListener("click", () => {
    document.getElementById("photo-dialog-image").src = image.src;
    document.getElementById("photo-dialog-image").alt = memory.title;
    document.getElementById("photo-dialog-caption").textContent = memory.title;
    photoDialog.showModal();
  });

  const caption = document.createElement("div");
  caption.className = "memory-caption";
  const copy = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = memory.title;
  const detail = document.createElement("span");
  detail.textContent = memory.detail;
  copy.append(title, detail);

  const mark = document.createElement("span");
  mark.className = "memory-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = index % 2 === 0 ? "♡" : "✧";
  caption.append(copy, mark);
  article.append(photoButton, caption);
  return article;
}

/* Visor de cartas: rellena el diálogo con el contenido seleccionado. */
function openLetter(letter) {
  document.getElementById("dialog-title").textContent = letter.title;
  document.getElementById("dialog-copy").textContent = letter.message;
  document.getElementById("dialog-signature").textContent = letter.signature
    ? `— ${letter.signature}`
    : "";
  letterDialog.showModal();
}

/* Lista de cartas: prepara la tarjeta y la fecha que ve cada persona. */
function createLetterCard(letter) {
  const article = document.createElement("article");
  article.className = "letter-card";
  const openButton = document.createElement("button");
  openButton.className = "letter-card-open";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `Abrir carta: ${letter.title}`);
  openButton.addEventListener("click", () => openLetter(letter));
  const icon = document.createElement("span");
  icon.className = "letter-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "✉";

  const copy = document.createElement("span");
  copy.className = "letter-card-copy";
  const title = document.createElement("strong");
  title.textContent = letter.title;
  const detail = document.createElement("span");
  const date = new Date(letter.createdAt);
  const dateLabel = Number.isNaN(date.getTime())
    ? "Una carta para volver a leer"
    : new Intl.DateTimeFormat("es", { dateStyle: "long" }).format(date);
  detail.textContent = `${dateLabel} · ${letter.signature || "Con cariño"}`;
  copy.append(title, detail);
  openButton.append(icon, copy);
  const arrow = document.createElement("span");
  arrow.className = "letter-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";

  article.append(openButton, arrow);
  return article;
}

/* Publicación visible: dibuja las cartas iniciales y actualiza su contador. */
function renderLetters() {
  const list = document.getElementById("letter-list");
  const letters = initialLetters;
  list.replaceChildren(...letters.map(createLetterCard));
  document.getElementById("letter-count").textContent = String(letters.length);
  document.getElementById("letter-count-label").textContent =
    letters.length === 1 ? "carta publicada" : "cartas publicadas";
}

/* Formulario: recoge y normaliza los datos antes de enviarlos. */
function getFormValues() {
  const data = new FormData(form);
  return {
    title: String(data.get("title") || "").trim(),
    message: String(data.get("message") || "").trim(),
    signature: String(data.get("signature") || "").trim()
  };
}

/* Aniversario: calcula la fecha siguiente y el texto de la cuenta regresiva. */
function getDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function getUtcDay(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

function updateAnniversaryStatus() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isAnniversaryDay =
    today.getTime() >= relationshipStartDate.getTime() &&
    today.getDate() === relationshipStartDate.getDate();
  let nextAnniversary = new Date(
    today.getFullYear(),
    today.getMonth() + (today.getDate() > relationshipStartDate.getDate() ? 1 : 0),
    relationshipStartDate.getDate()
  );

  if (nextAnniversary.getTime() < relationshipStartDate.getTime()) {
    nextAnniversary = new Date(relationshipStartDate);
  }

  const daysUntilAnniversary = getUtcDay(nextAnniversary) - getUtcDay(today);
  anniversaryCountdown.textContent = isAnniversaryDay
    ? "Es hoy"
    : daysUntilAnniversary === 1
      ? "Falta 1 día para nuestro siguiente mes"
      : `Faltan ${daysUntilAnniversary} días para nuestro siguiente mes`;

  const todayKey = getDateKey(today);
  if (
    (isAnniversaryDay || PREVIEW_ANNIVERSARY_BANNER) &&
    promptedAnniversaryDate !== todayKey
  ) {
    promptedAnniversaryDate = todayKey;
    anniversaryDialog.showModal();
  }
}

/* Actualización diaria: recalcula el contador al comenzar cada día local. */
function scheduleAnniversaryStatusUpdate() {
  const now = new Date();
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );

  window.setTimeout(() => {
    updateAnniversaryStatus();
    scheduleAnniversaryStatusUpdate();
  }, nextMidnight.getTime() - now.getTime() + 50);
}

/* Carga inicial: dibuja la galería y las cartas publicadas. */
document.getElementById("gallery-grid").append(...memories.map(createMemoryCard));
renderLetters();

/* Contador del mensaje: refleja cuántos caracteres se han escrito. */
messageInput.addEventListener("input", () => {
  messageCount.textContent = `${messageInput.value.length} / 2000`;
});

/* Envío nativo: evita recargar la página al pulsar Enter en el formulario. */
form.addEventListener("submit", (event) => {
  event.preventDefault();
});

/* Envío por WhatsApp: valida el texto y abre un mensaje listo para compartir. */
document.getElementById("send-whatsapp").addEventListener("click", () => {
  if (!form.reportValidity()) return;

  const { title, message, signature } = getFormValues();
  if (!title || !message) {
    showStatus("Escribe un título y una carta antes de enviarla.", true);
    return;
  }

  const text = `*${title}*\n\n${message}${signature ? `\n\n— ${signature}` : ""}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  const whatsappWindow = window.open(whatsappUrl, "_blank");

  if (!whatsappWindow) {
    showStatus("El navegador bloqueó la ventana de WhatsApp. Permite ventanas emergentes e inténtalo de nuevo.", true);
    return;
  }
  whatsappWindow.opener = null;
  showStatus("WhatsApp se abrió con tu carta lista para enviar.");
});

/* Envío por correo: prepara un borrador para proponer una carta. */
document.getElementById("send-email").addEventListener("click", () => {
  if (!form.reportValidity()) return;

  const { title, message, signature } = getFormValues();
  if (!title || !message) {
    showStatus("Escribe un título y una carta antes de enviarla.", true);
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    showStatus("El administrador debe configurar su correo en script.js antes de usar esta opción.", true);
    return;
  }

  const subject = encodeURIComponent(`Carta para publicar: ${title}`);
  const body = encodeURIComponent(
    `Título: ${title}\n\nCarta:\n${message}${signature ? `\n\nFirma: ${signature}` : ""}`
  );
  window.location.href = `mailto:${adminEmail}?subject=${subject}&body=${body}`;
  showStatus("Se preparó el correo. Revísalo y pulsa Enviar en tu aplicación de correo.");
});

/* Cierre de ventanas: permite salir con los botones, el fondo o el enlace del aviso. */
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

[letterDialog, photoDialog, anniversaryDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

anniversaryLettersLink.addEventListener("click", () => anniversaryDialog.close());

/* Arranque del contador: muestra el estado actual y programa el siguiente cambio diario. */
updateAnniversaryStatus();
scheduleAnniversaryStatusUpdate();