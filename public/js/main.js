// Set here, not inline in the HTML: the reveal CSS hides sections under .js, so it must only apply once this file has actually loaded
document.documentElement.classList.add('js');

const reducedMotion =matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

// Mobile menu
const menuBtn = $('mobile-menu-button');
const menu = $('mobile-menu');
const setMenu = (open) => {
    menu.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));

// Scroll progress bar
const progress = $('progress');
addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

// Reveal sections as they enter the viewport
const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
    });
}, { rootMargin: '0px 0px -8% 0px' }); // any overlap counts: a ratio threshold fails for sections much taller than the screen
document.querySelectorAll('.reveal').forEach((el) => revealer.observe(el));

// Highlight the nav link of the section crossing the middle of the screen
const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('nav a[href^="#"]').forEach((a) =>
            a.setAttribute('aria-current', a.getAttribute('href') === '#' + entry.target.id));
    });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach((s) => spy.observe(s));

// Spotlight that follows the pointer on cards
document.querySelectorAll('.spot').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
});

// Cards tilt toward the pointer (mouse only: on touch it would fight scrolling)
if (!reducedMotion) {
    document.querySelectorAll('.tilt').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || card.matches(':focus-within')) return; // hold still while someone types or tabs in it
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            card.style.transition = 'transform .1s linear';
            card.style.transform = `perspective(900px) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transition = ''; card.style.transform = ''; });
    });
}

// Project flight: the cards wait one behind another in depth, and scrolling brings each to the front, then past the camera
const projects = $('projects');
const flightBtn = $('flight-toggle');
const flyCards = [...projects.querySelectorAll('article')];
const canFly = matchMedia('(min-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
const STEP = 0.7; // screens of scroll per card
let wantsGrid = false;
const flying = () => projects.classList.contains('flight');
const fly = () => {
    if (!flying()) return;
    const at = Math.min(Math.max(-projects.getBoundingClientRect().top / (STEP * innerHeight), 0), flyCards.length - 1);
    const k = Math.floor(at), f = at - k;
    const pos = k + (f < 0.5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2); // eased, so each card rests at the front
    flyCards.forEach((card, i) => {
        const d = i - pos, side = i % 2 ? 1 : -1; // d > 0: still ahead, d < 0: flying past
        const x = side * (d > 0 ? Math.min(d, 1.6) * 460 : d * 700);
        const opacity = d > 0 ? Math.max(0, 1 - d * 0.24) : Math.max(0, 1 + d * 2);
        card.style.translate = `calc(-50% + ${x.toFixed(1)}px) -50% ${(d > 0 ? -d * 1000 : Math.min(-d, 1) * 800).toFixed(1)}px`;
        card.style.scale = Math.min(1, (innerHeight - 200) / card.offsetHeight);
        card.style.opacity = opacity;
        card.style.zIndex = flyCards.length - i;
        card.style.pointerEvents = Math.abs(d) < 0.5 ? 'auto' : 'none';
    });
};
const setFlight = () => {
    const on = canFly.matches && !wantsGrid;
    document.documentElement.classList.toggle('can-fly', canFly.matches);
    projects.classList.toggle('flight', on);
    projects.style.height = on ? `${((flyCards.length - 1) * STEP + 1) * 100}vh` : '';
    flightBtn.textContent = on ? 'View as grid' : 'View in 3D';
    if (!on) flyCards.forEach((card) => ['translate', 'scale', 'opacity', 'z-index', 'pointer-events'].forEach((p) => card.style.removeProperty(p)));
    fly();
};
flightBtn.addEventListener('click', () => {
    wantsGrid = !wantsGrid;
    setFlight();
    projects.scrollIntoView({ behavior: 'instant' });
});
canFly.addEventListener('change', setFlight);
addEventListener('scroll', fly, { passive: true });
addEventListener('resize', fly);
// Keyboard: tabbing into a card that is still far away brings it to the front
flyCards.forEach((card, i) => card.addEventListener('focusin', () => {
    if (flying() && card.style.pointerEvents === 'none') scrollTo({ top: projects.getBoundingClientRect().top + scrollY + i * STEP * innerHeight, behavior: 'instant' });
}));
setFlight();

// Hero weave: a lattice of diamonds. A wave keeps travelling through it; diamonds near the pointer swell and turn gold
const weave = $('weave');
if (weave) {
    const ctx = weave.getContext('2d');
    const hero = weave.parentElement;
    const mouse = { x: -9999, y: -9999 };
    const S = 52; // lattice spacing in px
    let w, h, running = false;
    const diamond = (x, y, r) => {
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
        ctx.closePath();
    };
    const draw = (t) => {
        ctx.clearRect(0, 0, w, h);
        for (let y = 0, row = 0; y < h + S; y += S / 2, row++) {
            for (let x = (row % 2) * S / 2; x < w + S; x += S) {
                const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 220);
                const wave = 0.5 + 0.5 * Math.sin((x + y) * 0.012 - t * 0.0016);
                const r = S * (0.15 + 0.12 * wave + 0.2 * near);
                const color = near > 0.45 ? '#ffc46b' : '#7cc4ff';
                ctx.globalAlpha = 0.08 + 0.14 * wave + 0.6 * near;
                ctx.strokeStyle = color;
                diamond(x, y, r); ctx.stroke();
                if (wave > 0.75 || near > 0.15) { ctx.fillStyle = color; diamond(x, y, r * 0.3); ctx.fill(); }
            }
        }
    };
    const frame = (t) => {
        if (!running) return;
        draw(t);
        requestAnimationFrame(frame);
    };
    const resize = () => {
        const d = Math.min(devicePixelRatio || 1, 2);
        w = hero.clientWidth; h = hero.clientHeight;
        weave.width = w * d; weave.height = h * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        draw(0);
    };
    addEventListener('resize', resize);
    resize();
    if (!reducedMotion) { // with reduced motion the pattern stays as the still frame drawn above
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
        // Only animate while the hero is on screen
        new IntersectionObserver(([entry]) => {
            const was = running;
            running = entry.isIntersecting;
            if (running && !was) requestAnimationFrame(frame);
        }).observe(hero);
    }
}

// Hero rosette: concentric rings of woven shapes turning in alternating directions
const rosette = $('rosette');
if (rosette) {
    const ring = (r, n, shape, seconds, reverse) => {
        let items = '';
        for (let i = 0; i < n; i++) items += `<g transform="rotate(${(360 / n) * i}) translate(0 ${-r})">${shape}</g>`;
        return `<svg viewBox="-300 -300 600 600" style="animation-duration:${seconds}s;animation-direction:${reverse ? 'reverse' : 'normal'}"><circle r="${r}"/>${items}</svg>`;
    };
    rosette.innerHTML =
        ring(276, 48, '<path d="M-9 8 0-8 9 8Z"/>', 140, false) +
        ring(228, 24, '<path d="M0-16 12 0 0 16-12 0Z"/><path class="gold" d="M0-6 5 0 0 6-5 0Z"/>', 100, true) +
        ring(172, 16, '<path d="M0-20 15 0 0 20-15 0Z"/><path d="M0-10 7 0 0 10-7 0Z"/>', 80, false) +
        ring(112, 8, '<path d="M0-26 20 0 0 26-20 0Z"/><path class="gold" d="M0-8 6 0 0 8-6 0Z"/>', 60, true);
}

// Stats count up from zero the first time they scroll into view (the real number is already in the HTML)
if (!reducedMotion) {
    const counter = new IntersectionObserver((entries) => {
        entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            counter.unobserve(target);
            const end = +target.dataset.count, t0 = performance.now();
            const tick = (t) => {
                const k = Math.min(1, (t - t0) / 1200);
                target.textContent = Math.round(end * (1 - (1 - k) ** 3)) + (target.dataset.suffix || '');
                if (k < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        });
    });
    document.querySelectorAll('[data-count]').forEach((el) => counter.observe(el));
}

// Diamond cursor: replaces the system cursor for mouse users and opens into a ring over anything clickable
const cursor = $('cursor');
if (cursor && !reducedMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0, big = false, moving = false;
    const step = () => {
        cx += (tx - cx) * 0.45; cy += (ty - cy) * 0.45; // it is the only cursor now, so it must stay close to the real position
        cursor.style.transform = `translate(${cx}px, ${cy}px) rotate(45deg) scale(${big ? 2.4 : 1})`;
        moving = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3;
        if (moving) requestAnimationFrame(step);
    };
    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX; ty = e.clientY;
        big = !!e.target.closest?.('a, button');
        cursor.classList.toggle('big', big);
        cursor.style.opacity = 1;
        document.documentElement.classList.add('has-cursor'); // hide the system cursor only once ours is on screen
        if (!moving) { moving = true; requestAnimationFrame(step); }
    });
    document.documentElement.addEventListener('pointerleave', () => { cursor.style.opacity = 0; });
}

// Project details: a click on Details copies that card's .detail block into the shared dialog
const dialog = $('project-dialog');
if (dialog?.showModal) {
    document.querySelectorAll('[data-detail]').forEach((btn) => btn.addEventListener('click', () => {
        const card = btn.closest('article');
        const img = card.querySelector('img');
        $('pd-title').textContent = card.querySelector('h3').textContent;
        $('pd-img').src = img.src;
        $('pd-img').alt = img.alt;
        $('pd-body').innerHTML = card.querySelector('.detail').innerHTML; // our own static markup, never visitor input
        document.documentElement.classList.add('modal-open');
        dialog.showModal();
    }));
    $('pd-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // a click on the backdrop lands on the dialog itself
    dialog.addEventListener('close', () => document.documentElement.classList.remove('modal-open'));
}

// Skill tabs
const tabs = document.querySelectorAll('[role="tab"]');
const showTab = (tab) => {
    tabs.forEach((t) => t.setAttribute('aria-selected', t === tab));
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
};
tabs.forEach((tab) => tab.addEventListener('click', () => showTab(tab)));
showTab(tabs[0]);

// Copy email
const copyBtn = $('copy-email');
copyBtn.addEventListener('click', async () => {
    let ok;
    try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        ok = true;
    } catch {
        // In-app browsers (LinkedIn, WhatsApp) and http pages deny the Clipboard API; fall back to the old selection copy
        const t = document.createElement('textarea');
        t.value = copyBtn.dataset.email;
        t.style.cssText = 'position:fixed;opacity:0';
        document.body.append(t);
        t.select();
        ok = document.execCommand('copy');
        t.remove();
    }
    copyBtn.textContent = ok ? 'Copied!' : 'Copy failed';
    setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 1500);
});

// Terminal
const out = $('term-out');
const input = $('term-in');
const CV = './public/pdf/CV_Rivaldi_Syaputra_EN.pdf';
const commands = {
    help: { text: 'Commands: about, skills, projects, experience, certs, contact, cv, clear' },
    about: { text: 'AI-Assisted Full-stack Developer & IT Support, based in Bandung, Indonesia.', go: 'about' },
    skills: { text: 'Full-stack & ERP, AI prompting, DevOps & monitoring, networking, web, IT support.', go: 'skills' },
    projects: { text: 'Eleven projects: an ERP used across 130+ outlets, a face-recognition attendance app, and nine more.', go: 'projects' },
    experience: { text: 'AI-assisted full-stack developer at Exo Drinks since 2026, IT support and freelance work before that, UNIKOM, SMKN 4 Bandung.', go: 'experience' },
    certs: { text: 'Eight certificates: Cisco Networking Academy, Hackpoint, Digitalent, Talenta AI.', go: 'certificates' },
    contact: { text: 'rivaldisyaputra029@gmail.com or WhatsApp +62 896-5575-6358', go: 'contact' },
    cv: { text: 'Opening CV in a new tab.', open: CV },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function print(text, className = '') {
    const line = document.createElement('div');
    line.className = className;
    out.append(line);
    if (reducedMotion) {
        line.textContent = text; // textContent only: visitor input must never be parsed as HTML
    } else {
        line.classList.add('caret');
        for (const ch of text) { line.textContent += ch; await sleep(12); }
        line.classList.remove('caret');
    }
    out.scrollTop = out.scrollHeight;
}

let busy = Promise.resolve(); // queue commands so typed lines never interleave
function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    // Open right away, inside the click/submit event: Safari blocks window.open once the typing animation has been awaited
    if (commands[cmd]?.open) window.open(commands[cmd].open, '_blank', 'noopener');
    busy = busy.then(async () => {
        if (cmd === 'clear') { out.textContent = ''; return; }
        const line = document.createElement('div');
        line.className = 'text-sky';
        line.textContent = '› ' + cmd;
        out.append(line);
        const c = commands[cmd];
        if (!c) return print(`Command not found: ${cmd}. Type "help".`, 'text-amber');
        await print(c.text, 'text-fog');
        if (c.go) $(c.go).scrollIntoView();
    });
}

$('term-form').addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
});
document.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd)));

out.textContent = ''; // drop the no-JS fallback message
busy = busy
    .then(() => print('› whoami', 'text-sky'))
    .then(() => print('Rivaldi Syaputra. I build business systems and keep them running.', 'text-fog'))
    .then(() => print('Type "help" or tap a command below.', 'text-fog'));
