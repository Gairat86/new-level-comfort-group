import * as X from './vendor/three.bundle.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const out = x => 1 - Math.pow(1 - x, 4); const smooth = x => x * x * (3 - 2 * x);
// Небо по ходу стройки: ночь, рассвет, день, вечер. [доля прокрутки, цвет неба, цвет солнца, сила солнца, сила неба, угол солнца]
const SKY = [[0, '#1B2742', '#FFC38A', 1.5, .75, .5], [.1, '#33405F', '#FF9D66', 1.6, .7, .15], [.22, '#F0A07A', '#FFB27D', 2.6, .9, .3], [.42, '#BFD6E3', '#FFF4E2', 3.2, 1.15, .9], [.72, '#C9DDE8', '#FFF1DA', 3.2, 1.15, .75], [.92, '#F2B48C', '#FFB070', 2.8, .95, .32], [1, '#EFA57C', '#FFA562', 2.6, .9, .28]];

// Первый экран живёт по часам посетителя (time.js). [цвет неба, цвет солнца или луны, сила солнца, сила неба, высота солнца, его сторона, свет в окнах]
const HOURS = [['#141D35', '#9FB4E8', .9, .55, .75, -1.3, 1], ['#54507A', '#FFB08A', 1.7, .75, .16, -1.7, .75], ['#C4D8E4', '#FFE3BE', 2.8, 1.05, .5, -1.4, 0], ['#BFD6E3', '#FFF4E2', 3.2, 1.15, .95, -.8, 0], ['#CBD6DC', '#FFE2B4', 3.1, 1.05, .5, -.1, 0], ['#5B4A66', '#FF9D66', 2.2, .75, .17, .35, .85], ['#141D35', '#9FB4E8', .9, .55, .75, -1.3, 1]];

export async function start(canvas, ready) {
 const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
 const renderer = new X.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
 renderer.toneMapping = X.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = X.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
 const scene = new X.Scene(); scene.background = new X.Color(); scene.fog = new X.Fog(0, 16, 46);
 const pm = new X.PMREMGenerator(renderer); scene.environment = pm.fromScene(new X.RoomEnvironment(), .04).texture; pm.dispose();
 const camera = new X.PerspectiveCamera(32, 1, .1, 120); const sun = new X.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
 Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); scene.add(sun, sun.target);
 const ground = new X.Mesh(new X.CircleGeometry(60, 48), new X.MeshStandardMaterial({ roughness: 1, envMapIntensity: .2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

 const gltf = await new X.GLTFLoader().loadAsync('models/house.glb'); const model = gltf.scene; scene.add(model); model.updateMatrixWorld(true);
 let info = {}; model.traverse(o => { if (o.userData.nlcg) info = o.userData.nlcg; }); const stages = info.stages || [];
 // Свет, тени и камера настроены на модель радиусом около 4: большой дом уменьшаем до этого размера.
 if (info.fit) { model.scale.multiplyScalar(info.fit / (new X.Box3().setFromObject(model).getSize(new X.Vector3()).length() / 2)); model.updateMatrixWorld(true); }
 const box = new X.Box3().setFromObject(model); const mid = box.getCenter(new X.Vector3()); model.position.set(-mid.x, -box.min.y, -mid.z); model.updateMatrixWorld(true); const height = box.max.y - box.min.y; const radius = box.getSize(new X.Vector3()).length() / 2;
 const byStage = Array.from({ length: 11 }, () => []);
 (function walk(o) { if (o.userData.stage != null) { byStage[o.userData.stage].push(o); return; } o.children.forEach(walk); })(model);
 model.traverse(o => { if (o.isMesh) { const m = o.material; o.castShadow = !(m.transparent && m.opacity < .9); o.receiveShadow = true; } });
 // Детали встают слева направо; каждая помнит своё место и направление «вверх» в своих координатах.
 const parts = byStage.flatMap((list, s) => { const at = o => new X.Box3().setFromObject(o).getCenter(new X.Vector3()); const sorted = list.map(o => [o, at(o)]).sort((a, b) => a[1].x + a[1].z * .4 - b[1].x - b[1].z * .4); return sorted.map(([o], i) => ({ o, s, at: o.userData.at ?? (sorted.length > 1 ? i / (sorted.length - 1) * .62 : 0), lift: o.userData.lift || 0, fixed: !!o.userData.fixed, home: o.position.clone(), up: new X.Vector3(0, 1, 0).applyMatrix4(new X.Matrix4().copy(o.parent.matrixWorld).setPosition(0, 0, 0).invert()) })); });

 const inner = new X.PointLight('#FFB45E', 0, 9, 1.4); inner.position.set(0, height * .62, 0); scene.add(inner); const spill = new X.PointLight('#FFB45E', 0, 7, 1.6); spill.position.set(.4, 1.5, box.max.z - mid.z + 1.1); scene.add(spill); // вечером внутри горит свет
 const lamps = (info.lights || []).map(([x, y, z, power, far]) => { const l = new X.PointLight('#FFB45E', 0, far * model.scale.x * 1.6, 1.5); l.position.copy(model.localToWorld(new X.Vector3(x, y, z))); l.userData.power = power; scene.add(l); return l; }); if (lamps.length) { inner.visible = spill.visible = false; }
 const lamp = new X.HemisphereLight('#fff', '#b9a48c', 1); scene.add(lamp); const c1 = new X.Color(), c2 = new X.Color();
 let u = 0, b = 10, intro = still ? 1 : 0, wide = false, open = 0, lastB = -1, theta = null, raf = 0, last = performance.now(), visible = true, phase = window.NLCGTime?.now().phase ?? 6;
 function assemble(v) { if (Math.abs(v - lastB) < 1e-4) return; lastB = v; open = still ? 0 : smooth(clamp((v - 9) / .18)) * (1 - smooth(clamp((v - 9.84) / .15))); for (const p of parts) { if (!p.s) continue; const k = clamp((v - (p.s - 1) - p.at) / .34); p.o.visible = k > 0; p.o.position.copy(p.home); if (!still && k < 1 && !p.fixed) p.o.position.addScaledVector(p.up, 1.5 * (1 - out(k))); if (p.lift && open) p.o.position.addScaledVector(p.up, 1.8 * p.lift * open); } renderer.shadowMap.needsUpdate = true; }
 function sky() {
  let i = 0; while (i < SKY.length - 2 && u > SKY[i + 1][0]) i++; const a = SKY[i], z = SKY[i + 1], k = smooth(clamp((u - a[0]) / (z[0] - a[0]))); const mix = n => a[n] + (z[n] - a[n]) * k;
  scene.background.set(a[1]).lerp(c1.set(z[1]), k); scene.fog.color.copy(scene.background); ground.material.color.copy(scene.background).multiplyScalar(.86); sun.color.set(a[2]).lerp(c2.set(z[2]), k); let power = mix(3), air = mix(4), el = mix(5), az = -1.1 + u * 1.9;
  const j = Math.min(5, Math.floor(phase)), p = HOURS[j], n = HOURS[j + 1], f = smooth(clamp(phase - j)), sky = j === 1 || j === 4 ? smooth(clamp((phase - j - .5) * 8 + .5)) : f, own = 1 - smooth(clamp(u / .22)), at = i => p[i] + (n[i] - p[i]) * f; // own — насколько ещё виден час посетителя; sky — между сумерками и днём небо меняется быстро, чтобы текст всегда читался
  if (own) { scene.background.lerp(c1.set(p[0]).lerp(c2.set(n[0]), sky), own); scene.fog.color.copy(scene.background); ground.material.color.copy(scene.background).multiplyScalar(.86); sun.color.lerp(c1.set(p[1]).lerp(c2.set(n[1]), f), own); power += (at(2) - power) * own; air += (at(3) - air) * own; el += (at(4) - el) * own; az += (at(5) - az) * own; }
  sun.intensity = power; lamp.intensity = air; scene.environmentIntensity = air * .45;
  const dusk = Math.max((1 - smooth(clamp(u / .08))) * at(6), smooth(clamp((u - .86) / .1)) * .8) * clamp(lastB - 8.6); inner.intensity = 26 * dusk; spill.intensity = 9 * dusk; for (const l of lamps) l.intensity = l.userData.power * .34 * dusk;
  const old = sun.position.clone(); sun.position.set(Math.sin(az) * Math.cos(el) * 16, Math.sin(el) * 16 + 1.5, Math.cos(az) * Math.cos(el) * 16); if (old.distanceToSquared(sun.position) > .02) renderer.shadowMap.needsUpdate = true;
 }
 function frame(now) {
  raf = 0; const real = Math.max(0, (now - last) / 1000), dt = Math.min(.05, real || .016); last = now; let more = false;
  if (intro < 1) { intro = Math.min(1, intro + Math.min(.4, real) / 3.2); more = true; }
  const goal = -.62 + u * Math.PI * 2; if (theta == null || still) theta = goal; theta += (goal - theta) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - theta) > .0005) more = true;
  assemble(u < .02 ? Math.min(b, smooth(intro) * 10) : b); sky();
  // Кадр: в начале дом стоит справа (на телефоне — сверху) от заголовка, во время сборки — над подписью.
  const h = smooth(clamp(u / .1)); const w = canvas.clientWidth, H = canvas.clientHeight; const dist = radius / Math.sin(Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.min(1, w / H * (wide ? .8 : 1)))) * (wide ? .92 : .9) * (wide ? info.zoom ?? 1 : info.zoomPhone ?? 1) * (1 + open * (info.openZoom ?? .42) * (wide ? 1 : .4));
  const pitch = .3 - .1 * h + Math.sin(u * Math.PI) * .12 + open * .3; camera.position.set(Math.sin(theta) * Math.cos(pitch) * dist, height * .42 + Math.sin(pitch) * dist, Math.cos(theta) * Math.cos(pitch) * dist); camera.lookAt(0, height * .42 + open * (info.openLook ?? .75), 0);
  const sx = wide ? -w * .2 * (1 - h) : 0, sy = wide ? H * .07 * h - H * .02 : H * (.2 - .07 * h); camera.setViewOffset(w, H, sx, sy, w, H);
  scene.fog.near = dist + 5; scene.fog.far = dist + 34;
  renderer.render(scene, camera); if (more) go();
 }
 function go() { if (!raf && visible) raf = requestAnimationFrame(frame); }
 function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; wide = innerWidth >= 860; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, wide ? 2 : 1.75)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); go(); }
 new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) go(); }).observe(canvas);
 resize(); frame(performance.now()); ready();
 return { stages, resize, time(v) { phase = v; go(); }, set(nu, nb) { u = nu; b = nb; go(); }, snap(nu, nb) { u = nu; b = nb; intro = 1; theta = null; frame(performance.now()); return canvas; } };
}
