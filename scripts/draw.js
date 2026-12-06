import { drawMap } from "./map.js";

// Hàm nội suy tọa độ giữa ô cũ và ô mới để rắn trườn mượt 60fps
function lerpCoord(prev, curr) {
  const diff = curr - prev;
  // Nếu rắn vừa đi xuyên tường (bước nhảy > 1 ô), không trượt ngang qua màn hình
  if (Math.abs(diff) > 1) return curr;
  return prev + diff * progressGlobal;
}

let progressGlobal = 1;

export function renderFrame(ctx, tileSize, gridCount, state, progress) {
  progressGlobal = progress;
  const { snake, prevSnake, apple, obstacles, isGameOver } = state;

  // 1. Gọi map.js để vẽ nền tối, đường lưới 1px và vật cản
  drawMap(ctx, tileSize, gridCount, obstacles);

  // 2. Vẽ quả táo
  const ax = apple.x * tileSize + tileSize / 2;
  const ay = apple.y * tileSize + tileSize / 2;
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(ax, ay, tileSize * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // 3. Tính tọa độ mượt (nội suy) cho từng đốt rắn theo progress (0 -> 1)
  const points = snake.map((curr, i) => {
    const prev = prevSnake[i] || curr;
    return {
      x: lerpCoord(prev.x, curr.x) * tileSize + tileSize / 2,
      y: lerpCoord(prev.y, curr.y) * tileSize + tileSize / 2,
    };
  });

  // 4. Vẽ thân rắn liền mạch bo tròn thay vì từng ô vuông rời rạc
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = tileSize * 0.72;
  ctx.strokeStyle = "#10b981";

  for (let i = 0; i < points.length - 1; i++) {
    // Chỉ nối 2 đốt nằm cạnh nhau (tránh kẻ vạch ngang màn hình lúc rắn xuyên tường)
    if (Math.hypot(points[i].x - points[i + 1].x, points[i].y - points[i + 1].y) <= tileSize * 1.5) {
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();
    }
  }

  // Vẽ đầu rắn hình tròn nổi bật
  if (points.length > 0) {
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(points[0].x, points[0].y, tileSize * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Màn hình Game Over
  if (isGameOver) {
    ctx.fillStyle = "rgba(11, 15, 25, 0.78)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", ctx.canvas.width / 2, ctx.canvas.height / 2 - 8);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("Nhấn Space hoặc chọn chế độ ở trên để chơi lại", ctx.canvas.width / 2, ctx.canvas.height / 2 + 18);
  }
}