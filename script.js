const initialLetters = [
  {
    id: "carta-inicial",
    title: "Siempre encuentro mi hogar contigo",
    message: "Quería dejarte estas palabras para que puedas volver a ellas cuando quieras. Gracias por cada momento compartido, por las risas y por hacer que hasta los días sencillos se sientan especiales.\n\nOjalá este pequeño rincón nos recuerde todo lo bonito que seguimos construyendo, un recuerdo y una carta a la vez.",
    signature: "Con todo mi amor",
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

const storageKey = "un-lugar-para-nosotros.cartas.v2";
const legacyStorageKey = "un-lugar-para-nosotros.cartas.v1";
const whatsappNumber = "524793457847";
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

function isLetter(letter) {
  return letter &&
    typeof letter.id === "string" &&
    typeof letter.title === "string" &&
    typeof letter.message === "string" &&
    typeof letter.signature === "string" &&
    typeof letter.createdAt === "string";
}

function readLetterList(key) {
  const stored = window.localStorage.getItem(key);
  if (stored === null) return null;

  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new TypeError("El contenido guardado no es una lista de cartas.");
  }
  return parsed.filter(isLetter);
}

function readLetters() {
  try {
    const storedLetters = readLetterList(storageKey);
    if (storedLetters !== null) return storedLetters;

    const previousLetters = readLetterList(legacyStorageKey) || [];
    return [...previousLetters, ...initialLetters];
  } catch (error) {
    console.error("No se pudieron leer las cartas guardadas en este navegador.", error);
    showStatus("No se pudieron cargar las cartas guardadas en este navegador.", true);
    return [...initialLetters];
  }
}

let letters = readLetters();

function persistLetters(updatedLetters) {
  window.localStorage.setItem(storageKey, JSON.stringify(updatedLetters));
  letters = updatedLetters;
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
  openButton.className = "letter-open";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `Leer carta: ${letter.title}`);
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

  const arrow = document.createElement("span");
  arrow.className = "letter-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  openButton.append(icon, copy, arrow);

  const actions = document.createElement("div");
  actions.className = "letter-actions";

  const editButton = document.createElement("button");
  editButton.className = "letter-action letter-action-edit";
  editButton.type = "button";
  editButton.setAttribute("aria-label", `Editar carta: ${letter.title}`);
  editButton.title = "Editar carta";
  editButton.textContent = "✎";
  editButton.addEventListener("click", () => openEditDialog(letter));

  const deleteButton = document.createElement("button");
  deleteButton.className = "letter-action letter-action-delete";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Eliminar carta: ${letter.title}`);
  deleteButton.title = "Eliminar carta";
  deleteButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg>';
  deleteButton.addEventListener("click", () => openDeleteDialog(letter));

  actions.append(editButton, deleteButton);
  article.append(openButton, actions);
  return article;
}

function renderLetters() {
  const list = document.getElementById("letter-list");
  list.replaceChildren(...letters.map(createLetterCard));
  document.getElementById("letter-count").textContent = String(letters.length);
  document.getElementById("letter-count-label").textContent =
    letters.length === 1 ? "carta guardada aquí" : "cartas guardadas aquí";
}

function getFormValues() {
  const data = new FormData(form);
  return {
    title: String(data.get("title") || "").trim(),
    message: String(data.get("message") || "").trim(),
    signature: String(data.get("signature") || "").trim()
  };
}

document.getElementById("gallery-grid").append(
  ...memories.map(createMemoryCard)
);
renderLetters();

messageInput.addEventListener("input", () => {
  messageCount.textContent = `${messageInput.value.length} / 2000`;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const values = getFormValues();
  if (!values.title || !values.message) {
    showStatus("Escribe un título y una carta antes de guardarla.", true);
    return;
  }

  const letter = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `carta-${Date.now()}`,
    ...values,
    createdAt: new Date().toISOString()
  };
  try {
    persistLetters([letter, ...letters]);
    renderLetters();
    form.reset();
    messageCount.textContent = "0 / 2000";
    showStatus("Tu carta quedó guardada en este navegador.");
  } catch (error) {
    console.error("No se pudo guardar la carta en este navegador.", error);
    showStatus("No se pudo guardar la carta. Revisa el espacio disponible en este navegador.", true);
  }
});

const editDialog = document.getElementById("edit-letter-dialog");
const editForm = document.getElementById("edit-letter-form");
const editStatus = document.getElementById("edit-status");
const deleteDialog = document.getElementById("delete-letter-dialog");
const deleteNameStep = document.getElementById("delete-name-step");
const deleteConfirmStep = document.getElementById("delete-confirm-step");
const deleteNameInput = document.getElementById("delete-letter-name");
const deleteStatus = document.getElementById("delete-status");
let editingLetterId = null;
let deletingLetterId = null;

function openEditDialog(letter) {
  editingLetterId = letter.id;
  editForm.elements.title.value = letter.title;
  editForm.elements.message.value = letter.message;
  editForm.elements.signature.value = letter.signature;
  editStatus.textContent = "";
  editStatus.classList.remove("is-error");
  editDialog.showModal();
  editForm.elements.title.focus();
}

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!editForm.reportValidity()) return;

  const editedLetter = letters.find((letter) => letter.id === editingLetterId);
  if (!editedLetter) {
    editStatus.textContent = "No se encontró esa carta. Cierra y vuelve a intentarlo.";
    editStatus.classList.add("is-error");
    return;
  }

  const updatedLetter = {
    ...editedLetter,
    title: editForm.elements.title.value.trim(),
    message: editForm.elements.message.value.trim(),
    signature: editForm.elements.signature.value.trim()
  };
  const updatedLetters = letters.map((letter) =>
    letter.id === editingLetterId ? updatedLetter : letter
  );

  try {
    persistLetters(updatedLetters);
    renderLetters();
    editDialog.close();
    showStatus("La carta se actualizó correctamente.");
  } catch (error) {
    console.error("No se pudo guardar la carta editada.", error);
    editStatus.textContent = "No se pudo guardar el cambio. Revisa el espacio disponible en este navegador.";
    editStatus.classList.add("is-error");
  }
});

function openDeleteDialog(letter) {
  deletingLetterId = letter.id;
  deleteNameInput.value = "";
  deleteNameInput.dataset.expectedTitle = letter.title;
  deleteStatus.textContent = "";
  deleteStatus.classList.remove("is-error");
  deleteNameStep.hidden = false;
  deleteConfirmStep.hidden = true;
  deleteDialog.showModal();
  deleteNameInput.focus();
}

document.getElementById("verify-delete-name").addEventListener("click", () => {
  const expectedTitle = deleteNameInput.dataset.expectedTitle || "";
  if (deleteNameInput.value.trim().toLocaleLowerCase() !== expectedTitle.trim().toLocaleLowerCase()) {
    deleteStatus.textContent = "El título no coincide. Escríbelo tal como aparece en la carta.";
    deleteStatus.classList.add("is-error");
    deleteNameInput.focus();
    return;
  }

  const letter = letters.find((item) => item.id === deletingLetterId);
  if (!letter) {
    deleteStatus.textContent = "No se encontró esa carta. Cierra y vuelve a intentarlo.";
    deleteStatus.classList.add("is-error");
    return;
  }

  deleteStatus.textContent = "";
  deleteStatus.classList.remove("is-error");
  document.getElementById("delete-confirm-title").textContent = letter.title;
  deleteNameStep.hidden = true;
  deleteConfirmStep.hidden = false;
});

document.getElementById("confirm-delete-letter").addEventListener("click", () => {
  const updatedLetters = letters.filter((letter) => letter.id !== deletingLetterId);
  if (updatedLetters.length === letters.length) {
    deleteStatus.textContent = "No se encontró esa carta. Cierra y vuelve a intentarlo.";
    deleteStatus.classList.add("is-error");
    return;
  }

  try {
    persistLetters(updatedLetters);
    renderLetters();
    deleteDialog.close();
    showStatus("La carta se eliminó.");
    deletingLetterId = null;
  } catch (error) {
    console.error("No se pudo eliminar la carta.", error);
    deleteStatus.textContent = "No se pudo guardar el cambio. Revisa el espacio disponible en este navegador.";
    deleteStatus.classList.add("is-error");
  }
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

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

[letterDialog, photoDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});