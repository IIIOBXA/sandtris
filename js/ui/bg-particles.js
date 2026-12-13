const BG_COLORS = [
    'rgba(79, 172, 254, 0.25)',
    'rgba(249, 212, 35, 0.2)',
    'rgba(255, 94, 98, 0.2)',
    'rgba(67, 233, 123, 0.2)'
];

export function initBackground(canvas) {
    const ctx = canvas.getContext('2d');
    const motes = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < 45; i++) {
        motes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2.5 + 1,
            vx: (Math.random() - 0.5) * 0.35,
            vy: -Math.random() * 0.4 - 0.15,
            color: BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)]
        });
    }

    return function renderBackground() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (const m of motes) {
            m.x += m.vx;
            m.y += m.vy;

            if (m.y < -10) {
                m.y = canvas.height + 10;
                m.x = Math.random() * canvas.width;
            }
            if (m.x < -10) m.x = canvas.width + 10;
            if (m.x > canvas.width + 10) m.x = -10;

            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
        }
    };
}
