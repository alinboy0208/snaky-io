import { generateObstacles } from "./map.js";
import { renderFrame } from "./draw.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const counterEl = document.getElementById("counter");
const btnClassic = document.getElementById("btn-classic");
const btnObstacles = document.getElementById("btn-obstacles");

const TILE = 20;
const GRID = canvas.width / TILE;
const STEP_MS = 110;

let state = {
  snake: [],
  prevSnake: [],
  apple: { x: 10, y: 10 },
  obstacles: [],
  isGameOver: false,
};

let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let score = 0;
let mode = "classic";
let lastStepTime = 0;

function startGame(selectedMode) {
  mode = selectedMode;
  btnClassic.classList.toggle("active", mode === "classic");
  btnObstacles.classList.toggle("active", mode === "obstacles");

  const initialSnake = [
    { x: 5, y: 10 },
    { x: 4, y: 10 },
    { x: 3, y: 10 },
  ];

  state = {
    snake: initialSnake,
    prevSnake: initialSnake.map((s) => ({ ...s })),
    apple: { x: 12, y: 10 },
    obstacles: mode === "obstacles" ? generateObstacles(GRID, initialSnake, 10) : [],
    isGameOver: false,
  };

  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  counterEl.textContent = "Score: 0";
  spawnApple();
  lastStepTime = performance.now();
}

function spawnApple() {
  let x, y, occupied;
  do {
    x = Math.floor(Math.random() * GRID);
    y = Math.floor(Math.random() * GRID);
    occupied =
      state.snake.some((s) => s.x === x && s.y === y) ||
      state.obstacles.some((o) => o.x === x && o.y === y);
  } while (occupied);
  state.apple = { x, y };
}

function stepLogic() {
  if (state.isGameOver) return;

  dir = nextDir;
  state.prevSnake = state.snake.map((s) => ({ ...s }));

  const head = {
    x: (state.snake[0].x + dir.x + GRID) % GRID,
    y: (state.snake[0].y + dir.y + GRID) % GRID,
  };

  const hitSelf = state.snake.some((s) => s.x === head.x && s.y === head.y);
  const hitObs = mode === "obstacles" && state.obstacles.some((o) => o.x === head.x && o.y === head.y);

  if (hitSelf || hitObs) {
    state.isGameOver = true;
    return;
  }

  state.snake.unshift(head);

  if (head.x === state.apple.x && head.y === state.apple.y) {
    score++;
    counterEl.textContent = `Score: ${score}`;
    state.prevSnake.push({ ...state.prevSnake[state.prevSnake.length - 1] });
    spawnApple();
  } else {
    state.snake.pop();
  }
}

function gameLoop(timestamp) {
  const elapsed = timestamp - lastStepTime;

  if (elapsed >= STEP_MS && !state.isGameOver) {
    stepLogic();
    lastStepTime = timestamp;
  }

  const progress = state.isGameOver ? 1 : Math.min((timestamp - lastStepTime) / STEP_MS, 1);

  renderFrame(ctx, TILE, GRID, state, progress);
  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if ((key === "arrowup" || key === "w") && dir.y === 0) nextDir = { x: 0, y: -1 };
  if ((key === "arrowdown" || key === "s") && dir.y === 0) nextDir = { x: 0, y: 1 };
  if ((key === "arrowleft" || key === "a") && dir.x === 0) nextDir = { x: -1, y: 0 };
  if ((key === "arrowright" || key === "d") && dir.x === 0) nextDir = { x: 1, y: 0 };
  if (key === " " && state.isGameOver) startGame(mode);
});

btnClassic.addEventListener("click", () => startGame("classic"));
btnObstacles.addEventListener("click", () => startGame("obstacles"));

startGame("classic");
requestAnimationFrame(gameLoop);