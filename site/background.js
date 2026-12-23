(() => {
  // A slow field of curves behind the page. Draw once when motion is off.
  const canvas = document.querySelector("#background");
  const context = canvas.getContext("2d");
  const motion = document.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, ink, frame, lastFrame;
  let time = 0;
  let paused = false;
  const tau = 2 * Math.PI;

  function resize() {
    const scale = Math.min(devicePixelRatio, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    // Leave the main reading column dark.
    ink = context.createLinearGradient(0, 0, width, 0);
    ink.addColorStop(0, "#9f6cff");
    ink.addColorStop(0.14, "#8057ef61");
    ink.addColorStop(0.32, "#7a6eff29");
    ink.addColorStop(0.56, "#8465fc9e");
    ink.addColorStop(0.8, "#4281ff92");
    ink.addColorStop(1, "#38daf7");
    draw();
  }

  function curve(x, strand, upper) {
    const t = time * 0.18 + (upper ? 1.8 : 0);
    const arc = Math.sin(tau * (0.84 * x + 0.02) + 0.35 * Math.sin(t));
    const twist = Math.cos(tau * x + t * 0.62 + strand * 0.6);
    const ripple = Math.cos(tau * 1.53 * x + t + strand * 1.3);
    const middle = upper ? 0.25 + 0.12 * arc : 0.66 + 0.18 * arc;
    return height * (middle + 0.038 * ripple + 0.12 * strand * twist);
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    context.strokeStyle = ink;
    context.lineWidth = 0.85;
    const count = width < 760 ? 10 : 17;
    for (const upper of [false, true]) {
      for (let i = 0; i < count; i++) {
        const strand = i / (count - 1) - 0.5;
        context.globalAlpha = (upper ? 0.16 : 0.26) * (1 - Math.abs(strand));
        context.beginPath();
        for (let j = 0; j <= 100; j++) {
          context.lineTo((width * j) / 100, curve(j / 100, strand, upper));
        }
        context.stroke();
      }
    }
    // A few points follow the same curves at different speeds.
    for (let i = 0; i < 18; i++) {
      const x = (i * 0.618 + time * (0.008 + 0.002 * (i % 5))) % 1;
      const y = curve(x, (i % 5) / 4 - 0.5, i % 2 === 0);
      const light = x < 0.58 ? "#b690ff" : "#66dfff";
      context.fillStyle = light;
      const clarity =
        width < 760 ? 0.34 : 0.22 + 0.53 * Math.min(1, Math.abs(x - 0.26) * 3);
      context.globalAlpha = clarity * (0.72 + 0.28 * Math.sin(time * 0.85 + i));
      context.beginPath();
      context.arc(x * width, y, 1.6, 0, tau);
      context.fill();
      context.globalAlpha *= 0.13;
      context.beginPath();
      context.arc(x * width, y, 5, 0, tau);
      context.fill();
    }
  }

  function tick(now) {
    if (now - lastFrame >= 1000 / 24) {
      time += Math.min(now - lastFrame, 100) / 1000;
      lastFrame = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    motion.hidden = reduced.matches;
    document.querySelector(".visual").classList.toggle("paused", paused);
    motion.setAttribute(
      "aria-label",
      paused ? "Resume background motion" : "Pause background motion",
    );
    if (paused || reduced.matches || document.hidden) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  }
  motion.onclick = () => {
    paused = !paused;
    syncMotion();
  };
  reduced.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  new ResizeObserver(resize).observe(canvas);
  resize();
  syncMotion();
})();
