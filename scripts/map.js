export function drawMap(ctx, tileSize, gridCount, obstacles) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  // 1. Nền map tối sâu
  ctx.fillStyle = "#0f1523";
  ctx.fillRect(0, 0, width, height);

  // 2. Vẽ đường lưới 1px mảnh (hairline grid)
  ctx.strokeStyle = "#192236";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < gridCount; i++) {
    const pos = i * tileSize + 0.5; // +0.5 giúp nét 1px trên Canvas cực sắc, không bị nhòe
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, height);
    ctx.moveTo(0, pos);
    ctx.lineTo(width, pos);
  }
  ctx.stroke();

  // 3. Vẽ vật cản (Chế độ 2) với viền cảnh báo sắc nét
  for (const obs of obstacles) {
    const x = obs.x * tileSize;
    const y = obs.y * tileSize;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2.5, y + 2.5, tileSize - 5, tileSize - 5);
  }
}

export function generateObstacles(gridCount, snake, count = 10) {
  const obstacles = [];
  while (obstacles.length < count) {
    const x = Math.floor(Math.random() * gridCount);
    const y = Math.floor(Math.random() * gridCount);

    // Chừa vùng an toàn phía trước mặt rắn lúc mới xuất phát
    const inSafeZone = snake.some((s) => Math.abs(s.x - x) < 5 && Math.abs(s.y - y) < 2);
    const duplicate = obstacles.some((o) => o.x === x && o.y === y);

    if (!inSafeZone && !duplicate) {
      obstacles.push({ x, y });
    }
  }
  return obstacles;
}