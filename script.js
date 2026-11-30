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

const storageKey = "un-lugar-para-nosotros.cartas.v1";
const letterChangesKey = "un-lugar-para-nosotros.cambios-cartas.v1";
const whatsappNumber = "524793457847";
const form = document.getElementById("letter-form");
const formStatus = document.getElementById("form-status");
const messageInput = document.getElementById("letter-message");
const messageCount = document.getElementById("message-count");
const letterDialog = document.getElementById("letter-dialog");
const deleteDialog = document.getElementById("delete-dialog");
const photoDialog = document.getElementById("photo-dialog");
const fallbackImage = new URL("IMG/z_default_image.jpeg", document.baseURI).href;
const saveLetterButton = document.getElementById("save-letter-button");
const cancelEditButton = document.getElementById("cancel-edit");
const deleteTitleInput = document.getElementById("delete-title-confirmation");
const confirmDeleteButton = document.getElementById("confirm-delete");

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

function readSavedLetters() {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      throw new TypeError("El contenido guardado no es una lista de cartas.");
    }

    return parsed.filter((letter) =>
      letter &&
      typeof letter.id === "string" &&
      typeof letter.title === "string" &&
      typeof letter.message === "string" &&
      typeof letter.signature === "string" &&
      typeof letter.createdAt === "string"
    );
  } catch (error) {
    console.error("No se pudieron leer las cartas guardadas en este navegador.", error);
    showStatus("No se pudieron cargar las cartas guardadas en este navegador.", true);
    return [];
  }
}

let savedLetters = readSavedLetters();
let letterChanges = readLetterChanges();
let editingLetter = null;
let deletingLetter = null;

function readLetterChanges() {
  try {
    const stored = window.localStorage.getItem(letterChangesKey);
    if (!stored) return { overrides: {}, deletedIds: [] };

    const parsed = JSON.parse(stored);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.overrides ||
      typeof parsed.overrides !== "object" ||
      Array.isArray(parsed.overrides) ||
      !Array.isArray(parsed.deletedIds) ||
      !parsed.deletedIds.every((id) => typeof id === "string")
    ) {
      throw new TypeError("El contenido guardado para los cambios de cartas no es válido.");
    }

    return parsed;
  } catch (error) {
    console.error("No se pudieron leer los cambios de cartas guardados.", error);
    showStatus("No se pudieron cargar los cambios de cartas de este navegador.", true);
    return { overrides: {}, deletedIds: [] };
  }
}

function saveLetterChanges(nextChanges) {
  window.localStorage.setItem(letterChangesKey, JSON.stringify(nextChanges));
  letterChanges = nextChanges;
}

function getVisibleLetters() {
  const deletedIds = new Set(letterChanges.deletedIds);
  const fixedLetters = initialLetters
    .filter((letter) => !deletedIds.has(letter.id))
    .map((letter) => ({ ...letter, ...letterChanges.overrides[letter.id] }));
  return [...savedLetters, ...fixedLetters];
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

  const actions = document.createElement("div");
  actions.className = "letter-card-actions";

  const editButton = document.createElement("button");
  editButton.className = "letter-icon-button";
  editButton.type = "button";
  editButton.setAttribute("aria-label", `Editar carta: ${letter.title}`);
  editButton.title = "Editar carta";
  editButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
  editButton.addEventListener("click", () => beginEditingLetter(letter));

  const deleteButton = document.createElement("button");
  deleteButton.className = "letter-icon-button letter-icon-button-danger";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Eliminar carta: ${letter.title}`);
  deleteButton.title = "Eliminar carta";
  deleteButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/></svg>';
  deleteButton.addEventListener("click", () => beginDeletingLetter(letter));

  actions.append(editButton, deleteButton);
  article.append(openButton, arrow, actions);
  return article;
}

function renderLetters() {
  const list = document.getElementById("letter-list");
  const letters = getVisibleLetters();
  list.replaceChildren(...letters.map(createLetterCard));
  document.getElementById("letter-count").textContent = String(letters.length);
  document.getElementById("letter-count-label").textContent =
    letters.length === 1 ? "carta guardada aquí" : "cartas guardadas aquí";
}

function beginEditingLetter(letter) {
  editingLetter = { id: letter.id, isSaved: savedLetters.some((saved) => saved.id === letter.id) };
  form.elements.title.value = letter.title;
  messageInput.value = letter.message;
  form.elements.signature.value = letter.signature;
  messageCount.textContent = `${messageInput.value.length} / 2000`;
  saveLetterButton.textContent = "Guardar cambios";
  cancelEditButton.hidden = false;
  showStatus(`Editando: ${letter.title}`);
  document.getElementById("write-title").scrollIntoView({ behavior: "smooth", block: "start" });
  form.elements.title.focus({ preventScroll: true });
}

function resetLetterEditor() {
  editingLetter = null;
  form.reset();
  messageCount.textContent = "0 / 2000";
  saveLetterButton.innerHTML = 'Guardar aquí <span aria-hidden="true">♡</span>';
  cancelEditButton.hidden = true;
}

function beginDeletingLetter(letter) {
  deletingLetter = letter;
  deleteTitleInput.value = "";
  deleteTitleInput.setCustomValidity("");
  confirmDeleteButton.disabled = true;
  document.getElementById("delete-final-warning").hidden = true;
  document.getElementById("delete-target-title").textContent = `Carta seleccionada: “${letter.title}”`;
  document.getElementById("delete-status").textContent = "";
  deleteDialog.showModal();
  deleteTitleInput.focus();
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

  if (editingLetter) {
    try {
      if (editingLetter.isSaved) {
        const updatedLetters = savedLetters.map((letter) =>
          letter.id === editingLetter.id ? { ...letter, ...values } : letter
        );
        window.localStorage.setItem(storageKey, JSON.stringify(updatedLetters));
        savedLetters = updatedLetters;
      } else {
        const nextChanges = {
          ...letterChanges,
          overrides: {
            ...letterChanges.overrides,
            [editingLetter.id]: values
          }
        };
        saveLetterChanges(nextChanges);
      }

      resetLetterEditor();
      renderLetters();
      showStatus("Los cambios de tu carta quedaron guardados.");
    } catch (error) {
      console.error("No se pudieron guardar los cambios de la carta.", error);
      showStatus("No se pudieron guardar los cambios. Revisa el espacio disponible en este navegador.", true);
    }
    return;
  }

  const letter = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `carta-${Date.now()}`,
    ...values,
    createdAt: new Date().toISOString()
  };
  const updatedLetters = [letter, ...savedLetters];

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updatedLetters));
    savedLetters = updatedLetters;
    renderLetters();
    form.reset();
    messageCount.textContent = "0 / 2000";
    showStatus("Tu carta quedó guardada en este navegador.");
  } catch (error) {
    console.error("No se pudo guardar la carta en este navegador.", error);
    showStatus("No se pudo guardar la carta. Revisa el espacio disponible en este navegador.", true);
  }
});

cancelEditButton.addEventListener("click", () => {
  resetLetterEditor();
  showStatus("Edición cancelada; la carta original se conservó.");
});

deleteTitleInput.addEventListener("input", () => {
  const titleMatches = Boolean(deletingLetter) &&
    deleteTitleInput.value.trim() === deletingLetter.title;
  confirmDeleteButton.disabled = !titleMatches;
  document.getElementById("delete-final-warning").hidden = !titleMatches;
});

document.getElementById("cancel-delete").addEventListener("click", () => {
  deletingLetter = null;
  deleteDialog.close();
});

confirmDeleteButton.addEventListener("click", () => {
  if (!deletingLetter || deleteTitleInput.value.trim() !== deletingLetter.title) {
    confirmDeleteButton.disabled = true;
    return;
  }

  const isSaved = savedLetters.some((letter) => letter.id === deletingLetter.id);
  const title = deletingLetter.title;
  try {
    if (isSaved) {
      const updatedLetters = savedLetters.filter((letter) => letter.id !== deletingLetter.id);
      window.localStorage.setItem(storageKey, JSON.stringify(updatedLetters));
      savedLetters = updatedLetters;
    } else {
      const nextOverrides = { ...letterChanges.overrides };
      delete nextOverrides[deletingLetter.id];
      saveLetterChanges({
        overrides: nextOverrides,
        deletedIds: [...new Set([...letterChanges.deletedIds, deletingLetter.id])]
      });
    }

    deletingLetter = null;
    deleteDialog.close();
    renderLetters();
    showStatus(`Se eliminó la carta “${title}”.`);
  } catch (error) {
    console.error("No se pudo eliminar la carta.", error);
    document.getElementById("delete-status").textContent =
      "No se pudo eliminar la carta. Revisa el espacio disponible en este navegador e inténtalo de nuevo.";
    document.getElementById("delete-status").classList.add("is-error");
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