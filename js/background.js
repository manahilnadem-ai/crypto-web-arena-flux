const canvas = document.getElementById("ambient");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

let t = 0;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const g = ctx.createRadialGradient(
    canvas.width * (0.5 + Math.sin(t * 0.0003) * 0.1),
    canvas.height * (0.4 + Math.cos(t * 0.0004) * 0.1),
    200,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width
  );

  g.addColorStop(0, "rgba(120, 80, 255, 0.06)");
  g.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  t += 16;
  requestAnimationFrame(draw);
}

draw();
