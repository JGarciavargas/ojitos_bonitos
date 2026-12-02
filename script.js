const initialLetters = [
  {
    id: "carta-inicial",
    title: "cada que estoy contigo, me siento en casa",
    message: "Quería dejarte estas palabras para que puedas volver a ellas cuando quieras. Gracias por cada momento compartido, por las risas y por hacer que hasta los días sencillos se sientan especiales.\n\nOjalá este pequeño rincón nos recuerde todo lo bonito que seguimos construyendo, un recuerdo y una carta a la vez.",
    signature: "Con todo mi caliño -Alex",
    createdAt: "2026-01-01T12:00:00.000Z"
  }
];

const memories = [
  { image: "IMG/foto_1.jpeg", title: "Un día bonito", detail: "De esos que queremos repetir" },
  { image: "IMG/foto_2.jpeg", title: "Nuestro momento", detail: "Un recuerdo para guardar" },
  { image: "IMG/foto_3.jpeg", title: "Juntos", detail: "Siempre se siente mejor" },
  { image: "IMG/foto_4.jpeg", title: "Una sonrisa", detail: "De nuestras favoritas" },
  { image: "IMG/foto_5.jpeg", title: "Un pedacito de nosotros", detail: "Para volver a este día" }
];

const whatsappNumber = "524793457847";
const adminEmail = "thesilvergaming1204@gmail.com";
const form = document.getElementById("letter-form");
const formStatus = document.getElementById("form-status");
const messageInput = document.getElementById("letter-message");
const messageCount = document.getElementById("message-count");
const letterDialog = document.getElementById("letter-dialog");
const photoDialog = document.getElementById("photo-dialog");
const fallbackImage = new URL("IMG/z_default_image.jpeg", document.baseURI).href;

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

function showStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", isError);
}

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

function openLetter(letter) {
  document.getElementById("dialog-title").textContent = letter.title;
  document.getElementById("dialog-copy").textContent = letter.message;
  document.getElementById("dialog-signature").textContent = letter.signature
    ? `— ${letter.signature}`
    : "";
  letterDialog.showModal();
}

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

function renderLetters() {
  const list = document.getElementById("letter-list");
  const letters = initialLetters;
  list.replaceChildren(...letters.map(createLetterCard));
  document.getElementById("letter-count").textContent = String(letters.length);
  document.getElementById("letter-count-label").textContent =
    letters.length === 1 ? "carta publicada" : "cartas publicadas";
}

function getFormValues() {
  const data = new FormData(form);
  return {
    title: String(data.get("title") || "").trim(),
    message: String(data.get("message") || "").trim(),
    signature: String(data.get("signature") || "").trim()
  };
}

document.getElementById("gallery-grid").append(...memories.map(createMemoryCard));
renderLetters();

messageInput.addEventListener("input", () => {
  messageCount.textContent = `${messageInput.value.length} / 2000`;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
});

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

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

[letterDialog, photoDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});