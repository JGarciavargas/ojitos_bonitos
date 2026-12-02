const canvas = document.getElementById("binary-heart-bg");
const context = canvas?.getContext("2d", { alpha: false });

if (canvas && context) {
  const config = {
    fontSize: 17,
    changeProbability: 0.08,
    fps: 15,
    heartScale: 0.34,
    whiteColor: "rgba(255, 255, 255, 0.18)",
    redColor: "rgba(255, 26, 26, 0.62)",
    redGlow: "rgba(255, 0, 0, 0.4)"
  };
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let columns = 0;
  let rows = 0;
  let grid = [];
  let heartMask = [];
  let lastFrameTime = 0;
  let animationFrameId = 0;
  let gridInitialized = false;

  function isInsideHeart(column, row) {
    const characterWidth = config.fontSize * 0.65;
    const characterHeight = config.fontSize * 1.1;
    const scale = Math.min(columns * characterWidth, rows * characterHeight) * config.heartScale;
    const x = ((column - columns / 2) * characterWidth) / scale;
    const y = -((row - rows / 2) * characterHeight) / scale + 0.15;
    const curve = x * x + y * y - 1;
    return curve * curve * curve - x * x * y * y * y <= 0;
  }

  function initializeGrid() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const characterWidth = config.fontSize * 0.65;
    const characterHeight = config.fontSize * 1.1;
    columns = Math.ceil(width / characterWidth);
    rows = Math.ceil(height / characterHeight);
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

  function draw() {
    const width = canvas.width / Math.min(window.devicePixelRatio || 1, 1.5);
    const height = canvas.height / Math.min(window.devicePixelRatio || 1, 1.5);
    context.fillStyle = "#050505";
    context.fillRect(0, 0, width, height);
    context.font = `bold ${config.fontSize}px "Courier New", Courier, monospace`;
    context.textBaseline = "top";

    const characterWidth = config.fontSize * 0.65;
    const characterHeight = config.fontSize * 1.1;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        if (Math.random() < config.changeProbability) {
          grid[row][column] = grid[row][column] === "1" ? "0" : "1";
        }

        if (heartMask[row][column]) {
          context.fillStyle = config.redColor;
          context.shadowColor = config.redGlow;
          context.shadowBlur = 4;
        } else {
          context.fillStyle = config.whiteColor;
          context.shadowBlur = 0;
        }

        context.fillText(grid[row][column], column * characterWidth, row * characterHeight);
      }
    }
    context.shadowBlur = 0;
  }

  function animate(time) {
    if (time - lastFrameTime >= 1000 / config.fps) {
      lastFrameTime = time;
      draw();
    }
    animationFrameId = window.requestAnimationFrame(animate);
  }

  function syncAnimation() {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = 0;
    if (!canvas.hidden && !motionPreference.matches && !document.hidden) {
      lastFrameTime = 0;
      animationFrameId = window.requestAnimationFrame(animate);
    }
  }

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
