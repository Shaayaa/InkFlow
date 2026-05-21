// Canvas background initializer (PT78-style particle network with pointer interaction)
(function initBackground() {
  if (typeof window === 'undefined') return;
  window.addEventListener('load', () => {
    const container = document.getElementById('animated-bg');
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement | null;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;
    const particles: any[] = [];
    const count = 140;
    const maxDistance = 160;
    const mouse: any = { x: null, y: null, active: false };

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createParticle = () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      radius: Math.random() * 1.6 + 1.1,
      hue: 190 + Math.random() * 80,
      phase: Math.random() * Math.PI * 2
    });

    const init = () => {
      resize();
      particles.length = 0;
      for (let i = 0; i < count; i++) particles.push(createParticle());
    };

    const drawBackground = () => {
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#02050d');
      bg.addColorStop(0.3, '#07101f');
      bg.addColorStop(0.6, '#061428');
      bg.addColorStop(1, '#02030a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(255,255,255,0.02)';
      ctx.beginPath();
      ctx.arc(width * 0.35, height * 0.25, width * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(width * 0.75, height * 0.65, width * 0.18, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (time: number) => {
      drawBackground();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.012;

        if (p.x < -80) p.x = width + 80;
        if (p.x > width + 80) p.x = -80;
        if (p.y < -80) p.y = height + 80;
        if (p.y > height + 80) p.y = -80;

        if (mouse.active && mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 160) {
            const force = (1 - dist / 160) * 0.035;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            ctx.strokeStyle = `hsla(${p.hue}, 82%, 78%, ${(1 - dist / 160) * 0.2})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        p.vx *= 0.995;
        p.vy *= 0.995;

        const alpha = 0.22 + Math.sin(p.phase + time / 950) * 0.16;
        const radius = p.radius + Math.sin(p.phase + time / 840) * 0.8;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDistance) {
            const strength = (1 - dist / maxDistance) * 0.18;
            ctx.strokeStyle = `hsla(${(p.hue + q.hue) / 2}, 75%, 75%, ${strength})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 12);
        glow.addColorStop(0, `hsla(${p.hue}, 90%, 70%, ${alpha})`);
        glow.addColorStop(0.35, `hsla(${p.hue}, 65%, 60%, ${alpha * 0.22})`);
        glow.addColorStop(1, 'rgba(2, 3, 9, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    };

    container.addEventListener('pointermove', (event) => {
      const rect = container.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.active = true;
    });

    container.addEventListener('pointerleave', () => {
      mouse.active = false;
    });

    init();
    window.addEventListener('resize', () => {
      dpr = window.devicePixelRatio || 1;
      init();
    });
    requestAnimationFrame(draw);
  });
})();
