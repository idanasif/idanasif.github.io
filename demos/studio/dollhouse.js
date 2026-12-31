// הבית כדגם תלת־ממדי שאפשר לסובב. נבנה בבלנדר; התאורה והצללים אפויים בתוך התמונות.
import * as THREE from 'three';
import {GLTFLoader} from './lib/jsm/loaders/GLTFLoader.js';

// המרה מאחוזים בתוכנית הבית לנקודה בדגם
const planPoint = (x, y, h) => {
  const px = x * 20, py = y * 11.16, s = 0.0152 * 3101 / (py + 2186);
  return new THREE.Vector3((px - 1000) * s, h, -169000 * (1 / (py + 2186) - 1 / 3101));
};

// מים עם אדוות עדינות ושינוי גוון
const waterTime = {value: 0};
const waterMat = () => new THREE.ShaderMaterial({
  transparent: true, uniforms: {t: waterTime},
  vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
  fragmentShader: `uniform float t; varying vec3 p;
    void main(){
      float a=sin(p.x*3.1+t*1.3+sin(p.z*2.3+t)), b=sin(p.z*3.7-t*1.1+sin(p.x*1.9-t*.7));
      float c=pow(1.-abs(a*b),9.);
      vec3 col=mix(vec3(.05,.45,.62),vec3(.22,.74,.84),.5+.25*(a+b));
      gl_FragColor=vec4(col+c*.22,.86);
    }`
});

export async function createHouse({canvas, rooms, pins, onPick, url = 'img/house.glb'}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 300);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x4a3c28, 1.6));
  const sun = new THREE.DirectionalLight(0xffe4bd, 2.4); sun.position.set(-12, 20, 10); scene.add(sun);

  const tl = new THREE.TextureLoader(), maps = {};
  const [gltf] = await Promise.all([new GLTFLoader().loadAsync(url), ...['shell', 'furn'].map(async n => {
    const t = await tl.loadAsync('img/house-' + n + '.jpg');
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); maps[n] = t;
  })]);
  const model = gltf.scene, plants = new Map();
  model.updateMatrixWorld(true);
  model.traverse(o => {
    if (!o.isMesh) return;
    const name = o.name.toLowerCase(), m = o.material;
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    if (name.startsWith('shell') || name.startsWith('furn')) {
      o.material = new THREE.MeshBasicMaterial({map: maps[name.startsWith('shell') ? 'shell' : 'furn']});
    } else if (name.startsWith('water')) {
      o.material = waterMat();
    } else if (name.startsWith('glass')) {
      o.material = new THREE.MeshPhongMaterial({color: 0xbfdbe6, transparent: true, opacity: .24, shininess: 160, specular: 0xffffff, depthWrite: false});
    } else {
      if (!plants.has(o.geometry)) plants.set(o.geometry, {color: m.color.clone(), at: []});
      plants.get(o.geometry).at.push(o.matrixWorld.clone());
    }
  });
  // צמחים זהים מצוירים יחד, כדי שהטלפון לא ייחנק
  const remove = [];
  model.traverse(o => { if (o.isMesh && plants.has(o.geometry)) remove.push(o); });
  remove.forEach(o => o.removeFromParent());
  plants.forEach((p, geo) => {
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({color: p.color, side: THREE.DoubleSide}), p.at.length);
    p.at.forEach((mx, i) => inst.setMatrixAt(i, mx));
    scene.add(inst);
  });
  scene.add(model);

  const spots = rooms.map(r => planPoint(r.x, r.y, 1.3));
  const corners = [];
  for (const x of [-14.6, 14.6]) for (const y of [0, 2.4]) for (const z of [planPoint(50, 4.5, 0).z, planPoint(50, 96, 0).z]) corners.push(new THREE.Vector3(x, y, z));
  const center = new THREE.Vector3(0, 0, (planPoint(50, 4.5, 0).z + planPoint(50, 96, 0).z) / 2);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 0, pitch = 0, zoom = 1, goal = null, W = 0, H = 0, running = false, touched = false, t0 = 0;
  const home = () => ({yaw: W < H ? -Math.PI / 2 : 0, pitch: .98});
  const look = center.clone();

  function place(dist) {
    camera.position.set(look.x + dist * Math.cos(pitch) * Math.sin(yaw), look.y + dist * Math.sin(pitch), look.z + dist * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(look); camera.updateMatrixWorld();
  }
  // המרחק שבו כל הבית נכנס למסך, בכל זווית
  function fit() {
    let lo = 10, hi = 250; const keep = look.clone(); look.copy(center);
    const v = new THREE.Vector3();
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2; place(mid);
      const inside = corners.every(c => { v.copy(c).project(camera); return Math.abs(v.x) < (W < H ? 1.13 : .98) && Math.abs(v.y) < .9; });
      if (inside) hi = mid; else lo = mid;
    }
    look.copy(keep); return hi;
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    const first = !W; W = w; H = h;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (first || !touched) ({yaw, pitch} = home());
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame); size(); if (!W) return;
    waterTime.value = still ? 0 : now / 1000;
    if (!touched && !still && !goal) yaw = home().yaw + Math.sin((now - t0) / 3200) * .16;
    if (goal) {
      goal.k = Math.min(1, (now - goal.t) / 750);
      const k = goal.k * goal.k * (3 - 2 * goal.k);
      look.lerpVectors(center, spots[goal.i], k);
      place(fit() * zoom * (1 - .68 * k));
      if (goal.k === 1) { const i = goal.i; goal = null; onPick(i); return; }
    } else { place(fit() * zoom); }
    renderer.render(scene, camera);
    const v = new THREE.Vector3();
    spots.forEach((s, i) => {
      v.copy(s).project(camera);
      pins[i].style.left = (v.x + 1) * 50 + '%'; pins[i].style.top = (1 - v.y) * 50 + '%';
    });
  }

  const pts = new Map(); let start = null, moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    start = [e.clientX, e.clientY]; moved = 0;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  canvas.addEventListener('pointermove', e => {
    const prev = pts.get(e.pointerId); if (!prev) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]); touched = true;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoom = Math.min(1.25, Math.max(.45, zoom * pinch / d)); pinch = d; moved = 99; return;
    }
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    moved += Math.abs(dx) + Math.abs(dy);
    yaw -= dx * .006; pitch = Math.min(1.45, Math.max(.45, pitch + dy * .004));
  });
  const up = e => {
    pts.delete(e.pointerId);
    if (e.type !== 'pointerup' || moved > 8 || !start) return;
    // לחיצה על רצפה של חדר נכנסת אליו
    const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(), hit = new THREE.Vector3();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -.3), hit)) return;
    let best = -1, d = 3.2;
    spots.forEach((s, i) => { const k = Math.hypot(s.x - hit.x, s.z - hit.z); if (k < d) { d = k; best = i; } });
    if (best >= 0) api.flyTo(best);
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  const api = {
    start() { look.copy(center); goal = null; if (running) return; running = true; t0 = performance.now(); requestAnimationFrame(frame); },
    stop() { running = false; },
    reset() { touched = false; zoom = 1; if (W) ({yaw, pitch} = home()); },
    flyTo(i) { if (still) return onPick(i); goal = {i, t: performance.now()}; }
  };
  return api;
}
