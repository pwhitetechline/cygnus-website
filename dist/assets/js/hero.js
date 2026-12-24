/* Cygnus constellation hero (Three.js) — ported from the live site's
   "Cygnus Matrix" scene so the shape matches cygnussoftwaresolutions.com
   exactly: same 7 node coordinates, same edge pairs, same particle cloud
   (420 particles clustered around the nodes, cyan / indigo / emerald),
   same glowing node spheres, camera, and slow parallax rotation.
   The live site's alternate "Pipeline Flow" mode is NOT included —
   constellation only.
   - If WebGL, THREE, or the canvas is unavailable, it exits silently and
     the CSS gradient behind it is the fallback — the page still works.
   - Respects prefers-reduced-motion: renders one static frame, no loop.
*/
(function () {
  var canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;
  var hero = canvas.parentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  var group = new THREE.Group();
  scene.add(group);

  // Node coordinates copied verbatim from the live site's scene.
  var cygnusNodes = [
    new THREE.Vector3(1.8, 3.4, 0.4),
    new THREE.Vector3(2.2, 0.9, 0.8),
    new THREE.Vector3(2.7, -2.6, -0.3),
    new THREE.Vector3(-0.9, 1.3, 1.1),
    new THREE.Vector3(5.1, 0.3, -0.6),
    new THREE.Vector3(-2.6, 2.2, 0.2),
    new THREE.Vector3(6.6, -0.8, -1.1)
  ];

  var particleCount = 420;
  var positions = new Float32Array(particleCount * 3);
  var constellationPositions = new Float32Array(particleCount * 3);
  var colors = new Float32Array(particleCount * 3);

  var cCyan = new THREE.Color('#22d3ee');
  var cIndigo = new THREE.Color('#6366f1');
  var cEmerald = new THREE.Color('#10b981');

  for (var i = 0; i < particleCount; i++) {
    var anchor = cygnusNodes[i % cygnusNodes.length];
    var spread = i < 120 ? 1.1 : 5.5;
    var cx = anchor.x + (Math.random() - 0.5) * spread;
    var cy = anchor.y + (Math.random() - 0.5) * spread;
    var cz = anchor.z + (Math.random() - 0.5) * spread;
    constellationPositions[i * 3] = cx;
    constellationPositions[i * 3 + 1] = cy;
    constellationPositions[i * 3 + 2] = cz;
    positions[i * 3] = cx;
    positions[i * 3 + 1] = cy;
    positions[i * 3 + 2] = cz;

    var pick = i % 5 === 0 ? cEmerald : i % 2 === 0 ? cCyan : cIndigo;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  var particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  var particleMat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.88
  });
  var particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);

  var starGeo = new THREE.SphereGeometry(0.11, 16, 16);
  var starMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
  cygnusNodes.forEach(function (pos) {
    var star = new THREE.Mesh(starGeo, starMat);
    star.position.copy(pos);
    group.add(star);
  });

  // Edge pairs copied verbatim from the live site's scene.
  var edgePairs = [
    [0, 1], [1, 2],
    [5, 3], [3, 1], [1, 4], [4, 6]
  ];
  var linePositions = [];
  edgePairs.forEach(function (pair) {
    var a = pair[0], b = pair[1];
    linePositions.push(
      cygnusNodes[a].x, cygnusNodes[a].y, cygnusNodes[a].z,
      cygnusNodes[b].x, cygnusNodes[b].y, cygnusNodes[b].z
    );
  });
  var lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  var lineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35
  });
  var lines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(lines);

  var targetMouseX = 0;
  var targetMouseY = 0;

  function resize() {
    var width = hero.clientWidth || window.innerWidth;
    var height = hero.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    group.position.x = width >= 1024 ? 1.4 : 0;
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', function (e) {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 0.55;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 0.35;
  }, { passive: true });

  if (reduced) {
    renderer.render(scene, camera);
    return;
  }

  var clock = 0;
  (function animate() {
    requestAnimationFrame(animate);
    clock += 0.008;
    group.rotation.y += (targetMouseX - group.rotation.y) * 0.04 + Math.sin(clock * 0.5) * 0.0012;
    group.rotation.x += (-targetMouseY - group.rotation.x) * 0.04;

    var posAttr = particleGeo.getAttribute('position');
    for (var i = 0; i < particleCount; i++) {
      var idx = i * 3;
      posAttr.array[idx] += (constellationPositions[idx] - posAttr.array[idx]) * 0.045;
      posAttr.array[idx + 1] += (constellationPositions[idx + 1] + Math.sin(clock * 1.5 + i) * 0.015 - posAttr.array[idx + 1]) * 0.045;
      posAttr.array[idx + 2] += (constellationPositions[idx + 2] - posAttr.array[idx + 2]) * 0.045;
    }
    posAttr.needsUpdate = true;
    renderer.render(scene, camera);
  })();
})();
