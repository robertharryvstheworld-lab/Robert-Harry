const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayKicker = document.getElementById("overlay-kicker");
const overlayTitle = document.getElementById("overlay-title");
const startButton = document.getElementById("start-button");

const size = 20;
const cells = canvas.width / size;
let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("neonSnakeBest") || 0);
let running = false;
let paused = false;
let timer;

bestEl.textContent = String(best).padStart(3, "0");

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  paused = false;
  placeFood();
  updateScore();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * cells),
      y: Math.floor(Math.random() * cells)
    };
  } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function updateScore() {
  scoreEl.textContent = String(score).padStart(3, "0");
  bestEl.textContent = String(best).padStart(3, "0");
}

function start() {
  reset();
  running = true;
  overlay.classList.add("hidden");
  clearInterval(timer);
  timer = setInterval(tick, 95);
}

function endGame() {
  running = false;
  clearInterval(timer);
  if (score > best) {
    best = score;
    localStorage.setItem("neonSnakeBest", String(best));
  }
  updateScore();
  overlayKicker.textContent = "GAME OVER";
  overlayTitle.textContent = `SCORE ${String(score).padStart(3, "0")}`;
  startButton.textContent = "TRY AGAIN";
  overlay.classList.remove("hidden");
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  if (paused) {
    overlayKicker.textContent = "SYSTEM";
    overlayTitle.textContent = "PAUSED";
    startButton.textContent = "RESUME";
    overlay.classList.remove("hidden");
  } else {
    overlay.classList.add("hidden");
  }
}

function tick() {
  if (paused) return;
  direction = nextDirection;
  const head = snake[0];
  const newHead = { x: head.x + direction.x, y: head.y + direction.y };

  if (
    newHead.x < 0 || newHead.x >= cells ||
    newHead.y < 0 || newHead.y >= cells ||
    snake.some(part => part.x === newHead.x && part.y === newHead.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(newHead);
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    if (score > best) best = score;
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw() {
  ctx.fillStyle = "#080d0b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(66, 232, 255, .055)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * size, 0);
    ctx.lineTo(i * size, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * size);
    ctx.lineTo(canvas.width, i * size);
    ctx.stroke();
  }

  ctx.shadowColor = "#ff4d76";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff4d76";
  ctx.beginPath();
  ctx.arc(food.x * size + size / 2, food.y * size + size / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#d4ff78" : "#b8ff38";
    ctx.shadowColor = "#b8ff38";
    ctx.shadowBlur = index === 0 ? 12 : 5;
    ctx.fillRect(part.x * size + 2, part.y * size + 2, size - 4, size - 4);
  });
  ctx.shadowBlur = 0;
}

function setDirection(x, y) {
  if (direction.x + x === 0 && direction.y + y === 0) return;
  nextDirection = { x, y };
}

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
  }
  if (key === "arrowup" || key === "w") setDirection(0, -1);
  if (key === "arrowdown" || key === "s") setDirection(0, 1);
  if (key === "arrowleft" || key === "a") setDirection(-1, 0);
  if (key === "arrowright" || key === "d") setDirection(1, 0);
  if (key === " ") togglePause();
});

startButton.addEventListener("click", () => {
  if (paused) togglePause();
  else start();
});

reset();
