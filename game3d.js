/* Original, procedural Ekstraklasa-style 3D match. No club logos or external models. */
(() => {
  const THREE = window.THREE;
  const canvas = document.querySelector('#c');
  const scoreEls = [document.querySelector('#ls'), document.querySelector('#rs')];
  const timeEl = document.querySelector('#time');
  const menu = document.querySelector('#menu');
  if (!THREE || !canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#91a6ae');
  scene.fog = new THREE.Fog('#91a6ae', 120, 245);
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 350);
  camera.position.set(0, 55, 82);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.HemisphereLight(0xe9f5ff, 0x294a31, 2.0));
  const sun = new THREE.DirectionalLight(0xfff4d9, 3.0);
  sun.position.set(-28, 65, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -75; sun.shadow.camera.right = 75;
  sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const mat = (color, roughness = 0.82, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const grass = mat('#277a3d');
  const stripeMats = [mat('#2b8142'), mat('#26773b')];
  const lineMat = new THREE.LineBasicMaterial({ color: '#f3f5e9' });
  const dark = mat('#19232a');
  const seatMats = ['#253d54', '#344d59', '#7d3545', '#b4a96b'].map(c => mat(c));
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const addBox = (parent, geometry, material, position, scale, cast = false) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position); mesh.scale.set(...scale);
    mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };

  // Pitch, alternating cut-grass bands, full-size white markings.
  addBox(scene, new THREE.PlaneGeometry(105, 68), grass, [0, -0.12, 0], [1, 1, 1]);
  const stripeGeo = new THREE.PlaneGeometry(105, 6.8);
  for (let i = 0; i < 10; i++) {
    const stripe = new THREE.Mesh(stripeGeo, stripeMats[i % 2]);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, -0.06, -30.6 + i * 6.8);
    stripe.receiveShadow = true; scene.add(stripe);
  }
  function fieldLine(points, closed = false) {
    const pts = points.map(([x, z]) => new THREE.Vector3(x, 0.025, z));
    if (closed && pts.length) pts.push(pts[0].clone());
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    scene.add(line); return line;
  }
  fieldLine([[-52.5, -34], [52.5, -34], [52.5, 34], [-52.5, 34]], true);
  fieldLine([[0, -34], [0, 34]]);
  for (const end of [-1, 1]) {
    fieldLine([[end * 41.5, -20.15], [end * 52.5, -20.15], [end * 52.5, 20.15], [end * 41.5, 20.15]], true);
    fieldLine([[end * 47, -9.15], [end * 52.5, -9.15], [end * 52.5, 9.15], [end * 47, 9.15]], true);
    const arc = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (0.28 + i / 24 * 0.44);
      arc.push([end * 41.5 - end * Math.cos(a) * 9.15, Math.sin(a) * 9.15]);
    }
    fieldLine(arc);
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), lineMat);
    spot.rotation.x = -Math.PI / 2; spot.position.set(end * 42.5, 0.03, 0); scene.add(spot);
  }
  const centerCircle = [];
  for (let i = 0; i < 65; i++) { const a = i / 64 * Math.PI * 2; centerCircle.push([Math.cos(a) * 9.15, Math.sin(a) * 9.15]); }
  fieldLine(centerCircle);
  const centerSpot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), lineMat);
  centerSpot.rotation.x = -Math.PI / 2; centerSpot.position.y = 0.03; scene.add(centerSpot);

  // Open-air stadium bowl with colored seating tiers and a low-poly crowd.
  addBox(scene, unitBox, dark, [0, -1.5, 0], [142, 2, 112]);
  for (const side of [-1, 1]) {
    for (let row = 0; row < 6; row++) {
      const z = side * (39 + row * 2.05);
      const y = 1.2 + row * 1.15;
      for (let section = 0; section < 5; section++) {
        const x = -47 + section * 23.5;
        addBox(scene, unitBox, seatMats[(row + section) % seatMats.length], [x, y, z], [22.8, 1.0, 1.65]);
      }
    }
    addBox(scene, unitBox, mat('#d9d6c5'), [0, 1.3, side * 37.6], [107, 0.32, 0.35]);
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 5; row++) {
      addBox(scene, unitBox, seatMats[(row + 1) % seatMats.length], [side * (59 + row * 2), 1.1 + row * 1.15, 0], [1.6, 1, 74 + row * 3]);
    }
  }
  const crowdGeo = new THREE.SphereGeometry(0.17, 5, 4);
  const crowd = new THREE.InstancedMesh(crowdGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 1150);
  const crowdColors = ['#e9e3cb', '#d4d8d4', '#c1464d', '#285d99', '#dfb84d', '#203c37'].map(c => new THREE.Color(c));
  const dummy = new THREE.Object3D(); let crowdIndex = 0;
  let seed = 7319; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (const side of [-1, 1]) for (let i = 0; i < 390; i++) {
    const row = Math.floor(rand() * 6), x = -51 + rand() * 102, z = side * (39 + row * 2.05 + (rand() - 0.5) * 1.2);
    dummy.position.set(x, 1.8 + row * 1.15 + rand() * 0.5, z); dummy.scale.setScalar(0.65 + rand() * 0.65); dummy.updateMatrix();
    crowd.setMatrixAt(crowdIndex, dummy.matrix); crowd.setColorAt(crowdIndex, crowdColors[Math.floor(rand() * crowdColors.length)]); crowdIndex++;
  }
  for (const side of [-1, 1]) for (let i = 0; i < 185; i++) {
    const row = Math.floor(rand() * 5), z = -37 + rand() * 74, x = side * (59 + row * 2 + (rand() - 0.5));
    dummy.position.set(x, 1.8 + row * 1.15 + rand() * 0.5, z); dummy.scale.setScalar(0.65 + rand() * 0.65); dummy.updateMatrix();
    crowd.setMatrixAt(crowdIndex, dummy.matrix); crowd.setColorAt(crowdIndex, crowdColors[Math.floor(rand() * crowdColors.length)]); crowdIndex++;
  }
  crowd.count = crowdIndex; crowd.instanceMatrix.needsUpdate = true; scene.add(crowd);
  for (const side of [-1, 1]) {
    addBox(scene, unitBox, mat('#28353a'), [side * 72, 8, 0], [2, 18, 114]);
    addBox(scene, unitBox, mat('#293a40'), [0, 8, side * 58], [146, 18, 2]);
  }

  // Goals are real 3D frames with a fine net behind the goal line.
  const postMat = mat('#f4f3e9', 0.42, { metalness: 0.12 });
  for (const side of [-1, 1]) {
    const gx = side * 53.35, depth = 2.4;
    for (const z of [-3.66, 3.66]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.44, 12), postMat);
      post.position.set(gx, 1.22, z); post.castShadow = true; scene.add(post);
      const rear = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.2, 8), postMat);
      rear.position.set(gx + side * depth, 1.1, z); scene.add(rear);
    }
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.32, 12), postMat);
    crossbar.rotation.x = Math.PI / 2; crossbar.position.set(gx, 2.44, 0); crossbar.castShadow = true; scene.add(crossbar);
    const rearBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 7.32, 8), postMat);
    rearBar.rotation.x = Math.PI / 2; rearBar.position.set(gx + side * depth, 2.18, 0); scene.add(rearBar);
    for (let i = 0; i <= 8; i++) {
      const z = -3.66 + i * 0.915;
      fieldLine([[gx, 0.15], [gx + side * depth, z]]);
      const netLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(gx + side * depth, 0.1, z), new THREE.Vector3(gx + side * depth, 2.2, z)]), new THREE.LineBasicMaterial({ color: '#d9e1d8', transparent: true, opacity: 0.35 })); scene.add(netLine);
    }
  }

  // Procedural, fully 3D footballer rigs: shirt, shorts, socks, boots, head, arms and animated legs.
  const shared = {
    body: new THREE.CapsuleGeometry(0.32, 0.48, 4, 8),
    shorts: new THREE.CylinderGeometry(0.29, 0.31, 0.34, 10),
    head: new THREE.SphereGeometry(0.22, 12, 10),
    limb: new THREE.CapsuleGeometry(0.105, 0.42, 3, 7),
    boot: new THREE.SphereGeometry(0.14, 8, 6)
  };
  const teamMaterials = [
    { shirt: mat('#0752c8', 0.55), trim: mat('#e9f4ff', 0.6), shorts: mat('#102e65'), socks: mat('#e9f4ff'), skin: mat('#d8a77d'), boot: mat('#202228', 0.5) },
    { shirt: mat('#c52d37', 0.55), trim: mat('#f5e8dd', 0.6), shorts: mat('#252b3a'), socks: mat('#c52d37'), skin: mat('#c99370'), boot: mat('#202228', 0.5) }
  ];
  function buildPlayer(team, x, z, controlled = false) {
    const group = new THREE.Group(); scene.add(group);
    const m = teamMaterials[team];
    const torso = new THREE.Mesh(shared.body, m.shirt); torso.position.y = 1.28; torso.castShadow = true; group.add(torso);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.15, 8), m.skin); neck.position.y = 1.8; group.add(neck);
    const head = new THREE.Mesh(shared.head, m.skin); head.position.y = 2.0; head.castShadow = true; group.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.222, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.46), mat('#30241f'));
    hair.position.y = 2.03; group.add(hair);
    const shorts = new THREE.Mesh(shared.shorts, m.shorts); shorts.position.y = 0.83; shorts.castShadow = true; group.add(shorts);
    const legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(s * 0.16, 0.72, 0); group.add(leg);
      const thigh = new THREE.Mesh(shared.limb, m.shorts); thigh.position.y = -0.22; thigh.castShadow = true; leg.add(thigh);
      const sock = new THREE.Mesh(shared.limb, m.socks); sock.scale.set(0.82, 0.72, 0.82); sock.position.y = -0.57; sock.castShadow = true; leg.add(sock);
      const boot = new THREE.Mesh(shared.boot, m.boot); boot.scale.set(0.78, 0.6, 1.25); boot.position.set(0, -0.9, -0.04); leg.add(boot);
      legs.push(leg);
      const arm = new THREE.Mesh(shared.limb, m.shirt); arm.position.set(s * 0.39, 1.31, 0); arm.rotation.z = s * -0.2; arm.castShadow = true; group.add(arm);
      const hand = new THREE.Mesh(shared.head, m.skin); hand.scale.setScalar(0.42); hand.position.set(s * 0.43, 0.99, 0); group.add(hand);
    }
    if (controlled) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 7, 32), mat('#e9f33d', 0.5, { emissive: '#59610b', emissiveIntensity: 0.5 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.035; group.add(ring);
    }
    group.position.set(x, 0, z);
    return { team, group, legs, x, z, vx: 0, vz: 0, controlled, run: 0, radius: 0.55, homeX: x, homeZ: z };
  }
  const players = [buildPlayer(0, -17, 0, true)];
  const formations = [[-25, -20], [-29, 20], [-5, -22], [-8, 22]];
  formations.forEach(([x, z]) => players.push(buildPlayer(0, x, z)));
  const opponents = [[15, 0], [24, -20], [25, 20], [39, -12], [40, 12]];
  opponents.forEach(([x, z]) => players.push(buildPlayer(1, x, z)));
  const human = players[0];

  // A regulation-sized ball, with raised dark panels so it reads clearly as a 3D football.
  const ball = new THREE.Group(); scene.add(ball);
  const ballRadius = 0.68;
  const ballCore = new THREE.Mesh(new THREE.SphereGeometry(ballRadius, 24, 18), mat('#f6f4ec', 0.38));
  ballCore.castShadow = true; ballCore.receiveShadow = true; ball.add(ballCore);
  const patchMat = mat('#202629', 0.48);
  const patchDirections = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
  for (const normal of patchDirections) {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.18, 5), patchMat);
    patch.position.copy(normal.clone().multiplyScalar(ballRadius * 0.985));
    patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    ball.add(patch);
  }
  const state = { x: 0, z: 0, y: ballRadius, vx: 0, vz: 0, vy: 0, scores: [0, 0], started: false, elapsed: 0, goalPause: 0 };

  // Floodlight masts and glowing lamps add depth beyond the pitch.
  const mastMat = mat('#3f4a4b', 0.45, { metalness: 0.4 });
  for (const x of [-66, 66]) for (const z of [-51, 51]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 21, 8), mastMat);
    mast.position.set(x, 10.5, z); mast.castShadow = true; scene.add(mast);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.35, 1.2), mat('#fff4cf', 0.25, { emissive: '#ffe7a3', emissiveIntensity: 1.3 }));
    lamp.position.set(x, 21.1, z); scene.add(lamp);
  }

  const keys = {};
  let joyX = 0, joyY = 0, joyId = null;
  const joy = document.querySelector('#joy');
  const stick = document.querySelector('#stick');

  addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
    if (e.code === 'Space') { e.preventDefault(); shoot(); }
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  function joyMove(e) {
    const rect = joy.getBoundingClientRect();
    const q = e.touches ? e.touches[0] : e;
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    let dx = q.clientX - cx, dy = q.clientY - cy;
    const max = rect.width * 0.32, length = Math.hypot(dx, dy) || 1;
    if (length > max) { dx = dx / length * max; dy = dy / length * max; }
    stick.style.transform = `translate(${dx}px,${dy}px)`;
    joyX = dx / max; joyY = dy / max;
  }
  joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
  function joyEnd() { joyId = null; joyX = joyY = 0; stick.style.transform = 'translate(0,0)'; }
  joy.addEventListener('pointerup', joyEnd);
  joy.addEventListener('pointercancel', joyEnd);

  document.querySelector('#start').addEventListener('click', () => {
    menu.classList.add('hidden');
    state.started = true;
    resetPositions();
  });
  document.querySelector('#shoot').addEventListener('pointerdown', e => { e.preventDefault(); shoot(); });
  document.querySelector('#pass').addEventListener('pointerdown', e => { e.preventDefault(); pass(); });

  function resetPositions() {
    state.x = 0; state.z = 0; state.y = ballRadius;
    state.vx = 0; state.vz = 0; state.vy = 0;
    human.group.position.set(human.homeX, 0, human.homeZ);
    human.vx = human.vz = 0;
  }
  function nearestTeammate() {
    let best = human, dist = Infinity;
    for (const p of players) {
      if (p.team !== 0) continue;
      const d = Math.hypot(p.group.position.x - state.x, p.group.position.z - state.z);
      if (d < dist && p !== human) { dist = d; best = p; }
    }
    return best;
  }
  function shoot() {
    if (!state.started) return;
    const dx = state.x - human.group.position.x, dz = state.z - human.group.position.z;
    if (Math.hypot(dx, dz) < 2.1) {
      const len = Math.hypot(53 - human.group.position.x, -human.group.position.z) || 1;
      state.vx = (53 - human.group.position.x) / len * 29;
      state.vz = -human.group.position.z / len * 29;
      state.vy = 7.5;
    }
  }
  function pass() {
    if (!state.started) return;
    const dx = state.x - human.group.position.x, dz = state.z - human.group.position.z;
    if (Math.hypot(dx, dz) >= 2.1) return;
    const target = nearestTeammate();
    const tx = target.group.position.x - state.x, tz = target.group.position.z - state.z;
    const len = Math.hypot(tx, tz) || 1;
    state.vx = tx / len * 15; state.vz = tz / len * 15; state.vy = 3.2;
  }

  function update(dt) {
    if (!state.started) return;
    if (state.goalPause > 0) {
      state.goalPause -= dt;
      if (state.goalPause <= 0) resetPositions();
      return;
    }
    state.elapsed += dt;
    const time = Math.floor(state.elapsed);
    timeEl.textContent = `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`;

    let inputX = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + joyX;
    let inputZ = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + joyY;
    const inputLen = Math.hypot(inputX, inputZ);
    if (inputLen > 1) { inputX /= inputLen; inputZ /= inputLen; }
    const moveSpeed = 11.5;
    human.vx = inputX * moveSpeed;
    human.vz = inputZ * moveSpeed;
    human.group.position.x += human.vx * dt;
    human.group.position.z += human.vz * dt;
    human.group.position.x = THREE.MathUtils.clamp(human.group.position.x, -51.2, 51.2);
    human.group.position.z = THREE.MathUtils.clamp(human.group.position.z, -32.7, 32.7);
    if (inputLen > 0.08) {
      human.group.rotation.y = Math.atan2(human.vx, human.vz);
      human.run += dt * 9;
    } else human.run *= 0.9;

    for (const p of players) {
      if (p.controlled) continue;
      if (p.team === 0) {
        const spacingX = p.homeX + (state.x - 0) * 0.12;
        const spacingZ = p.homeZ + (state.z - 0) * 0.08;
        p.vx = THREE.MathUtils.clamp(spacingX - p.group.position.x, -4, 4);
        p.vz = THREE.MathUtils.clamp(spacingZ - p.group.position.z, -4, 4);
      } else {
        const targetX = state.x, targetZ = state.z;
        let tx = targetX - p.group.position.x, tz = targetZ - p.group.position.z;
        const len = Math.hypot(tx, tz) || 1;
        p.vx = tx / len * (p === players[5] ? 8.4 : 6.4);
        p.vz = tz / len * (p === players[5] ? 8.4 : 6.4);
      }
      p.group.position.x += p.vx * dt;
      p.group.position.z += p.vz * dt;
      p.group.position.x = THREE.MathUtils.clamp(p.group.position.x, -51.2, 51.2);
      p.group.position.z = THREE.MathUtils.clamp(p.group.position.z, -32.7, 32.7);
      if (Math.hypot(p.vx, p.vz) > 0.2) p.group.rotation.y = Math.atan2(p.vx, p.vz);
      p.run += dt * 7;
    }

    for (const p of players) {
      const dx = state.x - p.group.position.x, dz = state.z - p.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.25) {
        const len = dist || 1;
        const nx = dx / len, nz = dz / len;
        const teamPush = p.team === 0 ? 1 : -1;
        state.vx += nx * (4.2 + teamPush * 0.2) * dt * 18;
        state.vz += nz * (4.2 + teamPush * 0.2) * dt * 18;
        if (p.team === 1 && dist < 0.9) {
          state.vx += (p.vx - state.vx) * 0.12;
          state.vz += (p.vz - state.vz) * 0.12;
        }
      }
      const swing = Math.sin(p.run) * 0.45;
      p.legs[0].rotation.x = swing; p.legs[1].rotation.x = -swing;
    }

    state.vx *= Math.pow(0.988, dt * 60);
    state.vz *= Math.pow(0.988, dt * 60);
    state.x += state.vx * dt;
    state.z += state.vz * dt;
    state.vy -= 17.5 * dt;
    state.y += state.vy * dt;
    if (state.y < ballRadius) { state.y = ballRadius; state.vy = 0; }

    if (state.z < -33.2) { state.z = -33.2; state.vz *= -0.62; }
    if (state.z > 33.2) { state.z = 33.2; state.vz *= -0.62; }
    if (state.x < -51.7) { state.x = -51.7; state.vx *= -0.62; }
    if (state.x > 51.7) { state.x = 51.7; state.vx *= -0.62; }

    if ((state.x < -52.5 || state.x > 52.5) && Math.abs(state.z) < 3.66 && state.y < 2.45) {
      const scoredFor = state.x > 52.5 ? 0 : 1;
      state.scores[scoredFor]++;
      scoreEls[scoredFor].textContent = state.scores[scoredFor];
      state.goalPause = 2.0;
    }
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.033); last = now;
    update(dt);

    ball.position.set(state.x, state.y, state.z);
    ball.rotation.x += state.vz * dt * 0.45;
    ball.rotation.z -= state.vx * dt * 0.45;

    const targetX = THREE.MathUtils.clamp(human.group.position.x * 0.32, -15, 15);
    const targetZ = THREE.MathUtils.clamp(human.group.position.z * 0.18, -8, 8);
    const desired = new THREE.Vector3(targetX, 44, 76 + targetZ);
    camera.position.lerp(desired, 1 - Math.pow(0.03, dt));
    camera.lookAt(targetX * 0.55, 0.5, targetZ - 8);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);
})();
