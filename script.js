const find = (selector) => document.querySelector(selector);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const welcome = find(".welcome");
const welcomeButton = find("#open-welcome");
const curtainButton = find("#open-curtain");
const story = find("#story");

welcomeButton.focus({ preventScroll: true });
welcomeButton.addEventListener("click", () => {
  welcomeButton.disabled = true;
  welcome.classList.add("closing");

  setTimeout(() => {
    welcome.hidden = true;
    story.inert = false;
    document.body.classList.remove("waiting");
    window.scrollTo(0, 0);
    curtainButton.focus({ preventScroll: true });
  }, reducedMotion.matches ? 0 : 420);
});

curtainButton.addEventListener("click", () => {
  const letter = find("#letter");
  curtainButton.setAttribute("aria-expanded", "true");
  find(".stage").classList.add("open");
  letter.inert = false;
  find("#anniversary").focus({ preventScroll: true });
  curtainButton.hidden = true;
});

// Solo el mensajito se guarda en el navegador. Los demás textos están en index.html.
const messageKey = "dani-seis-meses:mensajito";
const message = find("#message");
const messageStatus = find("#message-status");

try {
  const savedMessage = JSON.parse(localStorage.getItem(messageKey));
  if (typeof savedMessage === "string") message.value = savedMessage;
} catch {
  message.value = "";
}

message.addEventListener("input", () => { messageStatus.textContent = ""; });
find("#message-form").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    localStorage.setItem(messageKey, JSON.stringify(message.value));
    messageStatus.textContent = "Mensajito guardado 💖";
  } catch {
    messageStatus.textContent = "El navegador no pudo guardar el mensajito en este dispositivo.";
  }
});

// El dibujo termina su vuelta aunque el puntero salga antes de los 800 ms.
document.querySelectorAll(".side-kitty").forEach((kitty) => {
  const drawing = kitty.querySelector("svg");
  kitty.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches || drawing.getAnimations().length) return;
    drawing.animate([
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(180deg) scale(1.1)" },
      { transform: "rotate(360deg) scale(1)" },
    ], { duration: 800, easing: "cubic-bezier(.25,.65,.3,1)" });
  });
});

// El marco entra una vez al acercarse a la zona visible.
const reveal = find(".reveal");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  reveal.classList.add("pending");
  const showMoments = () => {
    reveal.classList.remove("pending");
    reveal.classList.add("visible");
    observer.disconnect();
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) showMoments();
  }, { threshold: .12 });
  observer.observe(reveal);
  reveal.addEventListener("focusin", showMoments, { once: true });
}

const video = find("#our-video");
const videoArt = find(".video-art");
if (video.querySelector("source").getAttribute("src")?.trim()) {
  video.addEventListener("playing", () => { videoArt.hidden = true; }, { once: true });
  video.preload = "metadata";
}

const particles = find("body > .particles");
const ambience = find(".ambience");
const hearts = ["💖", "💕", "❤️", "🌸"];
const decorations = ["🎵", "🎶", "♪", "♫", "✨", "bubble"];
const random = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(random(0, items.length))];

if (!reducedMotion.matches) {
  for (let index = 0; index < 20; index++) {
    const item = document.createElement("span");
    const decoration = decorations[index % decorations.length];
    if (decoration === "bubble") item.className = "bubble";
    else item.textContent = decoration;
    item.style.cssText = `--x:${random(0, 98)}%; --size:${random(13, 32)}px;
      --time:${random(17, 32)}s; --delay:-${random(0, 30)}s;`;
    ambience.append(item);
  }
}

// La fase de captura conserva el efecto al pulsar botones y la caja de texto.
document.addEventListener("click", (event) => {
  const target = event.target.getBoundingClientRect();
  const x = event.detail ? event.clientX : target.left + target.width / 2;
  const y = event.detail ? event.clientY : target.top + target.height / 2;
  const count = reducedMotion.matches ? 1 : 5;
  const layer = event.target.closest(".game-dialog")?.querySelector(".maze-particles") ?? particles;

  for (let index = 0; index < count; index++) {
    const heart = document.createElement("span");
    heart.textContent = pick(hearts);
    heart.style.cssText = `--x:${x}px; --y:${y}px; --size:${random(14, 28)}px;
      --hue:${random(-22, 18)}deg; --time:${random(.7, 1.35)}s;
      --dx:${random(-69, 59)}px; --dy:-${random(52, 125)}px;
      --turn:${random(-30, 30)}deg;`;
    layer.append(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }
}, { capture: true });

// # es pared, S es la salida y G marca dónde está Justin.
const mazeMap = [
  "###########################",
  "#S#.....#.#...........#...#",
  "#.#.###.#.#.#######.#.###.#",
  "#...#.#.#.........#.#.....#",
  "#####.#.#######.###.#####.#",
  "#.....#.....#...#...#.....#",
  "#.#########.#####.###.#####",
  "#.........#.#.....#...#...#",
  "#.#######.#.#.#####.###.#.#",
  "#.#.....#...#...#.......#.#",
  "#.#.###.#####.#.#########.#",
  "#.#.#.....#...#.......#...#",
  "#.#.#####.###########.#.###",
  "#.#.....#...........#.#...#",
  "#.#####.###########.#.###.#",
  "#.#...#.#.........#...#...#",
  "#.#.#.#.#.#####.#######.###",
  "#...#.#.#...#.#.......#.#.#",
  "#####.#.###.#.###.#####.#.#",
  "#...#.#...#.#...#.......#.#",
  "#.#.#.###.#.###.#########.#",
  "#.#.#.....#...#...........#",
  "#.#.#########.#####.###.###",
  "#.#.........#.....#...#...#",
  "#.#.#############.#######.#",
  "#.#......................G#",
  "###########################",
];
const mazeDialog = find("#maze-dialog");
const openMaze = find("#open-maze");
const mazeBoard = find("#maze-board");
const mazePlay = find("#maze-play");
const mazeReward = find("#maze-reward");
const mazePhoto = find("#justin-photo");
const mazeContext = mazeBoard.getContext("2d");
const mazeCell = mazeBoard.width / mazeMap[0].length;
const mazeStart = { x: mazeMap[1].indexOf("S"), y: 1 };
const mazeDirections = {
  up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0],
};
const mazeKeys = {
  arrowup: "up", arrowleft: "left", arrowdown: "down", arrowright: "right",
  w: "up", a: "left", s: "down", d: "right",
};
let mazePosition = { ...mazeStart };
let mazeRepeat;

function drawMaze() {
  mazeContext.fillStyle = "#fff8fc";
  mazeContext.fillRect(0, 0, mazeBoard.width, mazeBoard.height);
  mazeMap.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === "#") {
        mazeContext.fillStyle = (x + y) % 2 ? "#e69ac1" : "#dc87b4";
        mazeContext.fillRect(x * mazeCell, y * mazeCell, mazeCell, mazeCell);
      } else if (row[x] === "G") {
        mazeContext.save();
        mazeContext.translate((x + .5) * mazeCell, (y + .5) * mazeCell);
        mazeContext.rotate(Math.PI / 4);
        mazeContext.fillStyle = "#ffcc74";
        mazeContext.fillRect(-6, -6, 12, 12);
        mazeContext.strokeStyle = "#9a4e25";
        mazeContext.strokeRect(-6, -6, 12, 12);
        mazeContext.restore();
      }
    }
  });

  mazeContext.beginPath();
  mazeContext.arc((mazePosition.x + .5) * mazeCell, (mazePosition.y + .5) * mazeCell, 7.5, 0, 2 * Math.PI);
  mazeContext.fillStyle = "#b02972";
  mazeContext.fill();
  mazeContext.lineWidth = 1.5;
  mazeContext.strokeStyle = "#fff";
  mazeContext.stroke();
}

function stopMazeRepeat() {
  clearTimeout(mazeRepeat);
}

mazePhoto.addEventListener("load", () => {
  mazePhoto.hidden = false;
  find("#photo-heart").hidden = true;
});

function moveInMaze(direction) {
  if (mazePlay.hidden || !mazeDialog.open) return;
  const [dx, dy] = mazeDirections[direction];
  const x = mazePosition.x + dx;
  const y = mazePosition.y + dy;
  const cell = mazeMap[y]?.[x];
  if (!cell || cell === "#") return;

  mazePosition = { x, y };
  drawMaze();
  if (cell === "G") {
    stopMazeRepeat();
    mazePlay.hidden = true;
    mazeReward.hidden = false;
    if (!mazePhoto.hasAttribute("src")) mazePhoto.src = mazePhoto.dataset.photo;
    find("#maze-win-title").focus();
  }
}

function resetMaze() {
  stopMazeRepeat();
  mazePosition = { ...mazeStart };
  mazePlay.hidden = false;
  mazeReward.hidden = true;
  drawMaze();
  mazeBoard.focus();
}

openMaze.addEventListener("click", () => {
  mazeDialog.showModal();
  if (mazePlay.hidden) find("#maze-win-title").focus();
  else mazeBoard.focus();
});
mazeDialog.addEventListener("close", () => {
  stopMazeRepeat();
  openMaze.focus();
});
mazeDialog.addEventListener("keydown", (event) => {
  const direction = mazeKeys[event.key.toLowerCase()];
  if (!direction || mazePlay.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  moveInMaze(direction);
});
find("#reset-maze").addEventListener("click", resetMaze);
find("#replay-maze").addEventListener("click", resetMaze);
window.addEventListener("blur", stopMazeRepeat);

document.querySelectorAll(".maze-pad button").forEach((button) => {
  const { direction } = button.dataset;
  button.addEventListener("click", (event) => {
    if (event.detail === 0) moveInMaze(direction);
  });
  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    button.setPointerCapture(event.pointerId);
    stopMazeRepeat();
    moveInMaze(direction);
    const advance = () => {
      moveInMaze(direction);
      if (!mazePlay.hidden && mazeDialog.open) mazeRepeat = setTimeout(advance, 90);
    };
    if (!mazePlay.hidden) mazeRepeat = setTimeout(advance, 260);
  });
  button.addEventListener("pointerup", stopMazeRepeat);
  button.addEventListener("pointercancel", stopMazeRepeat);
  button.addEventListener("lostpointercapture", stopMazeRepeat);
});

drawMaze();

document.querySelector("#send-whatsapp").addEventListener("click", () => {
  const caja = document.querySelector("#message");
  const texto = caja.value.trim();

  if (!texto) {
    document.querySelector("#message-status").textContent =
      "Escribe tu mensajito primero 💌";
    caja.focus();
    return;
  }

  const numero = "51936327583";
  const enlace = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  window.open(enlace, "_blank", "noopener,noreferrer");
});
