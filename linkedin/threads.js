// The light threads from the portfolio hero (same formula as public/js/scene.js), drawn once on a 2D canvas.
// Used by banner.html and og.html: <canvas id="threads" data-x data-y data-scale> gives the center and size in CSS pixels.
const canvas = document.getElementById('threads');
const { x: CX, y: CY, scale: SCALE } = canvas.dataset;
const ratio = 2, time = 11, THREADS = 160, POINTS = 240; // time picks the frozen moment
canvas.width = canvas.clientWidth * ratio;
canvas.height = canvas.clientHeight * ratio;
const ctx = canvas.getContext('2d');
ctx.scale(ratio, ratio);
ctx.globalCompositeOperation = 'lighter';
ctx.lineWidth = 0.7;
const point = (u, thread) => {
    const a = thread * Math.PI * 2 + u * 2 + time * 0.25;
    const w = 2 + 0.75 * Math.sin(u * 3 - time * 0.7);
    const r = 6.4 + w * Math.cos(a);
    const near = 17 / (17 - w * 1.3 * Math.sin(a)); // perspective, seen from 17 units away like in the hero
    return [+CX + Math.cos(u) * r * near * SCALE, +CY - Math.sin(u) * r * near * SCALE];
};
for (let k = 0; k < THREADS; k++) {
    const isGold = k % 8 === 4;
    for (let i = 0; i < POINTS; i++) {
        const u = (i / POINTS) * Math.PI * 2;
        const glint = (0.5 + 0.5 * Math.sin(u * 2 - time * 1.3 + (k / THREADS) * 40)) ** 6;
        ctx.strokeStyle = `rgba(${isGold ? '255, 196, 107' : '74, 150, 235'}, ${(isGold ? 0.7 : 0.2) + glint * 0.2})`;
        ctx.beginPath();
        ctx.moveTo(...point(u, k / THREADS));
        ctx.lineTo(...point(((i + 1) / POINTS) * Math.PI * 2, k / THREADS));
        ctx.stroke();
    }
}
