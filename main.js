const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 500;

const keys = {};
let gameOver = false;
let rewinding = false;
let paused = false;
let score = 0;

const player = {
  x: 100,
  y: 250,
  size: 20,
  speed: 4,
  color: "#4df"
};

// Each object stores its full timeline states
const obstacles = [];
let timeFrames = []; // stores snapshots of obstacle states
const maxFrames = 200; // how many frames can be rewound (~3 seconds at 60fps)

function spawnObstacle() {
  obstacles.push({
    x: canvas.width,
    y: Math.random() * (canvas.height - 60) + 30,
    w: 30,
    h: 60,
    vx: -3
  });
}

function updateObstacles() {
  for (const o of obstacles) {
    o.x += o.vx;
  }
  if (obstacles.length && obstacles[0].x + obstacles[0].w < 0) {
    obstacles.shift();
    score++;
    document.getElementById("score").textContent = score;
  }
  if (Math.random() < 0.02) spawnObstacle();
}

function recordFrame() {
  const snapshot = obstacles.map(o => ({ ...o }));
  timeFrames.push(snapshot);
  if (timeFrames.length > maxFrames) timeFrames.shift();
}

function rewindFrame() {
  if (timeFrames.length > 0) {
    const last = timeFrames.pop();
    obstacles.length = 0;
    for (const o of last) obstacles.push({ ...o });
  }
}

function updatePlayer() {
  if (keys["w"]) player.y -= player.speed;
  if (keys["s"]) player.y += player.speed;
  if (keys["a"]) player.x -= player.speed;
  if (keys["d"]) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
}

function detectCollision() {
  for (const o of obstacles) {
    if (
      player.x < o.x + o.w &&
      player.x + player.size > o.x &&
      player.y < o.y + o.h &&
      player.y + player.size > o.y
    ) {
      gameOver = true;
    }
  }
}

function drawPlayer() {
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.size, player.size);
}

function drawObstacles() {
  ctx.fillStyle = "#fa4";
  for (const o of obstacles) {
    ctx.fillRect(o.x, o.y, o.w, o.h);
  }
}

function drawOverlay() {
  if (rewinding) {
    ctx.fillStyle = "rgba(80,180,255,0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (paused) {
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawObstacles();
  drawPlayer();
  drawOverlay();

  if (!paused && !gameOver) {
    if (rewinding) rewindFrame();
    else {
      recordFrame();
      updateObstacles();
      updatePlayer();
      detectCollision();
    }
  }

  if (gameOver) {
    ctx.fillStyle = "#fff";
    ctx.font = "32px Consolas";
    ctx.fillText("TEMPORAL FAILURE", canvas.width / 2 - 160, 240);
  }

  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "r") rewinding = true;
  if (e.code === "Space") paused = !paused;
});

document.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
  if (e.key.toLowerCase() === "r") rewinding = false;
});

gameLoop();
