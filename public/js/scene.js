// The 3D world behind the page: a woven valley with light threads in the hero and a star gate at every other section. Scrolling flies the camera through it.
// Only an enhancement: without WebGL, without the CDN, or with reduced motion, this never adds .world and the flat backdrop stays.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';

const NAVY = 0x071226, BLUE = 0x7cc4ff, GOLD = 0xffc46b;
const UNITS_PER_PX = 0.02; // how far the camera flies per scrolled pixel
const GEM_LOOP = 100;      // gems repeat every 100 units, so the flight never runs out of them

function start() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // throws when WebGL is missing
    const canvas = renderer.domElement;
    canvas.className = 'world-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    let quality = Math.min(devicePixelRatio, 2);
    const minQuality = Math.min(devicePixelRatio, 1.3); // below this, edges look jagged

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(NAVY, 18, 75);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 90);
    scene.add(new THREE.HemisphereLight(0xbfe0ff, NAVY, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(4, 8, 6);
    scene.add(sun);

    // Valley floor: the diamond weave is drawn in the shader from world coordinates, so it stays put while the mesh follows the camera
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(150, 100, 150, 100).rotateX(-Math.PI / 2),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, side: THREE.DoubleSide,
            uniforms: { time: { value: 0 }, blue: { value: new THREE.Color(BLUE) }, gold: { value: new THREE.Color(GOLD) } },
            vertexShader: `
                uniform float time; varying vec3 vPos; varying float vWave;
                void main() {
                    vec4 p = modelMatrix * vec4(position, 1.);
                    vWave = sin(p.x * .28 + time * .9) + cos(p.z * .24 + time * .7);
                    p.y += vWave * .55 + smoothstep(9., 45., abs(p.x)) * 13.;
                    vPos = p.xyz;
                    gl_Position = projectionMatrix * viewMatrix * p;
                }`,
            fragmentShader: `
                uniform vec3 blue, gold; varying vec3 vPos; varying float vWave;
                void main() {
                    vec2 q = vec2(vPos.x + vPos.z, vPos.x - vPos.z) / 3.2;
                    vec2 cell = abs(fract(q) - .5);
                    float d = max(cell.x, cell.y);          // 0 in the middle of a diamond, .5 on its edge
                    float aa = length(fwidth(q));
                    float line = max(1. - smoothstep(0., aa * 1.4, abs(d - .44)), 1. - smoothstep(0., aa * 1.4, abs(d - .27)));
                    float core = 1. - smoothstep(.1, .1 + aa, d);
                    float crest = smoothstep(.9, 1.7, vWave);
                    float fade = (1. - smoothstep(20., 72., distance(vPos, cameraPosition))) * (1. - smoothstep(.25, .7, aa));
                    gl_FragColor = vec4(mix(blue, gold, crest), (line * .5 + core * (.25 + crest * .6)) * fade);
                }`,
        }));
    floor.position.y = -6.5;
    scene.add(floor);

    const diamond = new THREE.OctahedronGeometry(1);
    const solid = (color) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18, flatShading: true, roughness: 0.35 });
    const blue = solid(BLUE), gold = solid(GOLD);
    // Hero: threads of light wound around a slowly breathing ring. The shader moves them, so 160 threads cost one draw call
    const THREADS = 160, POINTS = 180;
    const along = [];
    for (let k = 0; k < THREADS; k++) {
        for (let i = 0; i < POINTS; i++) along.push(i / POINTS, k / THREADS, 0, (i + 1) / POINTS, k / THREADS, 0);
    }
    const threads = new THREE.LineSegments(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(along, 3)),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            uniforms: { time: floor.material.uniforms.time, blue: { value: new THREE.Color(BLUE) }, gold: { value: new THREE.Color(GOLD) } },
            vertexShader: `
                uniform float time; uniform vec3 blue, gold; varying vec4 vColor;
                void main() { // position.x: how far along the thread, position.y: which thread
                    float u = position.x * 6.28318, a = position.y * 6.28318 + u * 2. + time * .25;
                    float w = 2. + .75 * sin(u * 3. - time * .7);
                    float r = 6.4 + w * cos(a);
                    vec4 p = modelViewMatrix * vec4(cos(u) * r, sin(u) * r, w * 1.3 * sin(a), 1.);
                    float isGold = step(.5, fract(position.y * 20.)) * step(fract(position.y * 20.), .6);
                    float glint = pow(.5 + .5 * sin(u * 2. - time * 1.3 + position.y * 40.), 6.); // light running along each thread
                    float near = smoothstep(1., 6., -p.z);                                        // fade before the camera touches them
                    vColor = vec4(mix(blue, gold, isGold), (mix(.26, .7, isGold) + glint * .4) * near * (1. - smoothstep(24., 70., -p.z)));
                    gl_Position = projectionMatrix * p;
                }`,
            fragmentShader: 'varying vec4 vColor; void main() { gl_FragColor = vColor; }',
        }));
    threads.frustumCulled = false; // its real shape only exists in the shader

    // Every other section: three eight-point star frames, the same star as the medals next to the headings
    const starFrame = (radius, width, depth) => {
        const outline = (r) => Array.from({ length: 16 }, (_, i) => {
            const a = i * Math.PI / 8, q = i % 2 ? r * 0.765 : r;
            return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q);
        });
        const shape = new THREE.Shape(outline(radius));
        shape.holes.push(new THREE.Path(outline(radius - width)));
        return new THREE.ExtrudeGeometry(shape, { depth, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
    };
    const deepBlue = solid(0x3a7fc4); // calmer than the gems, so the frames never outshine the text
    const frames3d = [[10.5, deepBlue, gold, 0], [9.3, gold, deepBlue, -3], [8.1, deepBlue, gold, -6]].map(([radius, main, trim, z]) =>
        ({ z, main, trim, wide: starFrame(radius, 0.16, 0.12), thin: starFrame(radius - 0.5, 0.04, 0.04) }));
    const gates = [...document.querySelectorAll('main section')].map((section, i) => {
        const gate = new THREE.Group();
        gate.userData.section = section;
        if (i === 0) gate.add(threads);
        else frames3d.forEach(({ z, main, trim, wide, thin }) => {
            const star = new THREE.Group().add(new THREE.Mesh(wide, main), new THREE.Mesh(thin, trim));
            star.position.z = z;
            gate.add(star);
        });
        scene.add(gate);
        return gate;
    });

    // Gems drift along both sides of the flight path and never cross the middle, where the text is
    const gems = Array.from({ length: 34 }, (_, i) => {
        const gem = new THREE.Mesh(diamond, i % 4 ? blue : gold);
        gem.scale.setScalar(0.25 + Math.random() * 0.75).multiply(new THREE.Vector3(1, 1.5, 1));
        gem.position.set((i % 2 ? 1 : -1) * (11 + Math.random() * 16), -3 + Math.random() * 13, 0);
        gem.userData = { z: Math.random() * GEM_LOOP, spin: 0.2 + Math.random() * 0.6 };
        scene.add(gem);
        return gem;
    });

    const resize = () => {
        renderer.setPixelRatio(quality);
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
    };
    addEventListener('resize', resize);
    resize();

    const pointer = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        pointer.x = e.clientX / innerWidth - 0.5;
        pointer.y = e.clientY / innerHeight - 0.5;
    });

    let z = -scrollY * UNITS_PER_PX, last = 0, frames = 0, slow = 0;
    const frame = (now) => {
        requestAnimationFrame(frame);
        const dt = Math.min(now - last, 100), t = now / 1000;
        last = now;
        // Weak GPUs: if most of a two-second window runs under 40 fps, render fewer pixels
        slow += dt > 25 && dt < 100; // 100 is a paused or hidden tab, not a weak GPU
        if (++frames === 90) {
            if (slow > 45 && quality > minQuality) { quality = Math.max(quality * 0.8, minQuality); resize(); }
            frames = slow = 0;
        }
        const ease = 1 - Math.exp(-dt / 140);
        const step = (-scrollY * UNITS_PER_PX - z) * ease;
        z += step;
        camera.position.x += (pointer.x * 3 - camera.position.x) * ease;
        camera.position.y += (-pointer.y * 1.6 - camera.position.y) * ease;
        camera.position.z = z;
        camera.rotation.set(-0.02, -pointer.x * 0.08, -pointer.x * 0.03);

        floor.position.z = z - 44;
        floor.material.uniforms.time.value = t;
        gates.forEach((gate, i) => {
            const top = gate.userData.section.getBoundingClientRect().top + scrollY;
            gate.position.set(0, 0, -top * UNITS_PER_PX - 17);
            // The hero gate starts behind the terminal, then centers itself so the camera passes through and not into it
            if (i === 0 && innerWidth >= 1024) gate.position.x = 6.6 * Math.min(Math.max((z - gate.position.z - 7) / 10, 0), 1);
            gate.visible = Math.abs(gate.position.z - z) < 85;
            gate.children.forEach((part, k) => { part.rotation.z = t * (k % 2 ? -0.09 : 0.07); });
        });
        gems.forEach((gem) => {
            gem.position.z = z + 5 - (((gem.userData.z + z) % GEM_LOOP) + GEM_LOOP) % GEM_LOOP;
            gem.rotation.y = t * gem.userData.spin;
        });
        renderer.render(scene, camera);
    };

    document.body.prepend(canvas);
    document.documentElement.classList.add('world');
    requestAnimationFrame(frame);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) start();
