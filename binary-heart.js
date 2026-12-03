/* Fondo binario: prepara el lienzo que dibuja el corazón en modo amor. */
const canvas = document.getElementById("binary-heart-bg");
const context = canvas?.getContext("2d", { alpha: false });

if (canvas && context) {
  /* Apariencia y ritmo: controla tamaño, color y velocidad de los dígitos. */
  const config = {
    fontSize: 17,
    changeProbability: 0.08,
    fps: 15,
    heartScale: 0.34,
    whiteColor: "rgba(255, 255, 255, 0.18)",
    redColor: "rgba(255, 26, 26, 0.62)"
  };
  const characterWidth = config.fontSize * 0.65;
  const characterHeight = config.fontSize * 1.1;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let columns = 0;
  let rows = 0;
  let grid = [];
  let heartMask = [];
  let pixelRatio = 1;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let lastFrameTime = 0;
  let animationFrameId = 0;
  let gridInitialized = false;

  /* Silueta del corazón: decide qué celdas se pintan de rojo. */
  function isInsideHeart(column, row) {
    const scale = Math.min(columns * characterWidth, rows * characterHeight) * config.heartScale;
    const x = ((column - columns / 2) * characterWidth) / scale;
    const y = -((row - rows / 2) * characterHeight) / scale + 0.15;
    const curve = x * x + y * y - 1;
    return curve * curve * curve - x * x * y * y * y <= 0;
  }

  /* Cuadrícula: adapta el lienzo a la ventana y genera sus dígitos iniciales. */
  function initializeGrid() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    canvas.width = Math.round(viewportWidth * pixelRatio);
    canvas.height = Math.round(viewportHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    columns = Math.ceil(viewportWidth / characterWidth);
    rows = Math.ceil(viewportHeight / characterHeight);
    grid = [];
    heartMask = [];

    for (let row = 0; row < rows; row += 1) {
      const digits = [];
      const mask = [];
      for (let column = 0; column < columns; column += 1) {
        digits.push(Math.random() > 0.5 ? "1" : "0");
        mask.push(isInsideHeart(column, row));
      }
      grid.push(digits);
      heartMask.push(mask);
    }

    gridInitialized = true;
    draw();
  }

  /* Dibujo: pinta la cuadrícula y actualiza solo los dígitos que cambian. */
  function drawCell(row, column) {
    const x = column * characterWidth;
    const y = row * characterHeight;
    context.fillStyle = "#050505";
    context.fillRect(x, y, characterWidth, characterHeight);
    context.fillStyle = heartMask[row][column] ? config.redColor : config.whiteColor;
    context.fillText(grid[row][column], x, y);
  }

  function draw() {
    context.fillStyle = "#050505";
    context.fillRect(0, 0, viewportWidth, viewportHeight);
    context.font = `bold ${config.fontSize}px "Courier New", Courier, monospace`;
    context.textBaseline = "top";

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        drawCell(row, column);
      }
    }
  }

  /* Animación: cambia dígitos de forma gradual según el ritmo configurado. */
  function animate(time) {
    if (time - lastFrameTime >= 1000 / config.fps) {
      lastFrameTime = time;
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          if (Math.random() < config.changeProbability) {
            grid[row][column] = grid[row][column] === "1" ? "0" : "1";
            drawCell(row, column);
          }
        }
      }
    }
    animationFrameId = window.requestAnimationFrame(animate);
  }

  /* Sincronización: pausa la animación si el tema, la pestaña o el sistema lo piden. */
  function syncAnimation() {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = 0;
    if (!canvas.hidden && !motionPreference.matches && !document.hidden) {
      lastFrameTime = 0;
      animationFrameId = window.requestAnimationFrame(animate);
    }
  }

  /* Tema: muestra o esconde el lienzo según el modo seleccionado. */
  function syncMode() {
    canvas.hidden = document.body.dataset.mode !== "amor";
    if (canvas.hidden) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
      return;
    }

    if (!gridInitialized) initializeGrid();
    else draw();
    syncAnimation();
  }

  /* Eventos de ventana: recalcula el fondo al redimensionar o cambiar preferencias. */
  window.addEventListener("resize", () => {
    if (!canvas.hidden) initializeGrid();
  });
  document.addEventListener("visibilitychange", syncAnimation);
  motionPreference.addEventListener("change", syncAnimation);
  new MutationObserver(syncMode).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-mode"]
  });
  syncMode();
}
