import { drawGame } from "./draw.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const counterEl = document.getElementById("counter");

const TILE = 20; // Kích thước mỗi ô: 20px -> lưới 20x20 ô
const GRID = canvas.width / TILE;

let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let apple = { x: 10, y: 10 };
let obstacles = [];
let score = 0;
let mode = "classic"; // "classic" (không vật cản) hoặc "obstacles" (có vật cản)
let isGameOver = false;
let loopTimer = null;

// Khởi tạo / Reset game theo chế độ
function startGame(selectedMode) {
  mode = selectedMode;
  snake = [
    { x: 5, y: 10 },
    { x: 4, y: 10 },
    { x: 3, y: 10 },
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  isGameOver = false;
  counterEl.textContent = "Score: 0";

  // Sinh 8 vật cản ngẫu nhiên nếu ở chế độ 2
  obstacles = [];
  if (mode === "obstacles") {
    while (obstacles.length < 8) {
      const pos = randomCell();
      // Tránh sinh vật cản đè lên rắn lúc mới bắt đầu
      const nearSnake = snake.some((s) => Math.abs(s.x - pos.x) < 4 && s.y === pos.y);
      if (!nearSnake && !isOccupied(pos.x, pos.y)) {
        obstacles.push(pos);
      }
    }
  }

  spawnApple();

  clearInterval(loopTimer);
  loopTimer = setInterval(update, 110); // Tốc độ game: 110ms / bước
}

function randomCell() {
  return {
    x: Math.floor(Math.random() * GRID),
    y: Math.floor(Math.random() * GRID),
  };
}

function isOccupied(x, y) {
  const hitSnake = snake.some((s) => s.x === x && s.y === y);
  const hitObs = obstacles.some((o) => o.x === x && o.y === y);
  return hitSnake || hitObs;
}

function spawnApple() {
  let pos;
  do {
    pos = randomCell();
  } while (isOccupied(pos.x, pos.y));
  apple = pos;
}

function update() {
  if (isGameOver) return;

  dir = nextDir;

  // Tính tọa độ đầu mới & cho phép đi xuyên tường (wrap-around)
  const head = {
    x: (snake[0].x + dir.x + GRID) % GRID,
    y: (snake[0].y + dir.y + GRID) % GRID,
  };

  // Kiểm tra thua: đụng chính thân/đuôi mình HOẶC đụng vật cản
  const hitSelf = snake.some((part) => part.x === head.x && part.y === head.y);
  const hitObstacle = mode === "obstacles" && obstacles.some((obs) => obs.x === head.x && obs.y === head.y);

  if (hitSelf || hitObstacle) {
    isGameOver = true;
    drawGame(ctx, TILE, snake, apple, obstacles, isGameOver);
    clearInterval(loopTimer);
    return;
  }

  snake.unshift(head);

  // Kiểm tra ăn táo
  if (head.x === apple.x && head.y === apple.y) {
    score++;
    counterEl.textContent = `Score: ${score}`;
    spawnApple();
  } else {
    snake.pop(); // Không ăn táo thì cắt đuôi để giữ nguyên độ dài
  }

  drawGame(ctx, TILE, snake, apple, obstacles, isGameOver);
}

// Điều khiển bằng phím mũi tên hoặc WASD
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if ((key === "arrowup" || key === "w") && dir.y === 0) nextDir = { x: 0, y: -1 };
  if ((key === "arrowdown" || key === "s") && dir.y === 0) nextDir = { x: 0, y: 1 };
  if ((key === "arrowleft" || key === "a") && dir.x === 0) nextDir = { x: -1, y: 0 };
  if ((key === "arrowright" || key === "d") && dir.x === 0) nextDir = { x: 1, y: 0 };
});

// Gắn sự kiện cho 2 nút chọn chế độ
document.getElementById("btn-classic").addEventListener("click", () => startGame("classic"));
document.getElementById("btn-obstacles").addEventListener("click", () => startGame("obstacles"));

// Mặc định vào game ở chế độ 1
startGame("classic");