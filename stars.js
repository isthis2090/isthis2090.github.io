// Slowly drifting, twinkling stars behind the page.
// They move even when a device asks for reduced motion: the owner wants them
// moving, and the drift is only a few pixels per second.
{
  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  const PER_STAR = 4500; // smaller number = more stars
  let stars = [], width = 0, height = 0;

  const newStar = () => ({
    x: Math.random(), y: Math.random(),
    size: 0.3 + Math.random() ** 2 * 1.3,
    speed: 1 + Math.random() * 7,            // pixels per second
    phase: Math.random() * 6.28,
    twinkle: 0.4 + Math.random() * 1.2,
  });

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#fff';
    const count = Math.round(width * height / PER_STAR);
    while (stars.length < count) stars.push(newStar());
    stars.length = count;
    paint(performance.now());
  }

  function paint(now) {
    const t = now / 1000;
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const x = (((s.x * width - s.speed * t) % width) + width) % width;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(s.phase + s.twinkle * t);
      ctx.beginPath();
      ctx.arc(x, s.y * height, s.size, 0, 7);
      ctx.fill();
    }
  }

  function loop(now) { paint(now); requestAnimationFrame(loop); }

  resize();
  requestAnimationFrame(loop);
  addEventListener('resize', resize);
}
