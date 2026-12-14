import * as THREE from "three";

const mount = document.querySelector("#scene");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#211512");
scene.fog = new THREE.FogExp2("#39221a", 0.045);

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
camera.position.set(0, 3.1, 10.8);
camera.lookAt(0, 1.7, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  alpha: false,
  powerPreference: "low-power",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight("#ffd6a0", "#241714", 2.0));

const keyLight = new THREE.DirectionalLight("#ffe0b0", 3.1);
keyLight.position.set(-4, 8, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight("#d46e42", 2.2);
rimLight.position.set(4, 4, -5);
scene.add(rimLight);

const materials = {
  darkStone: makeMaterial("#38241c", 0.96),
  stone: makeMaterial("#78503a", 0.9),
  litStone: makeMaterial("#a5734d", 0.88),
  bronze: makeMaterial("#b98343", 0.58, 0.36),
  darkBronze: makeMaterial("#54331f", 0.64, 0.27),
  gold: makeMaterial("#e3bd70", 0.48, 0.32),
  leather: makeMaterial("#512b22", 0.94),
  playerCloth: makeMaterial("#173b37", 0.9),
  playerSkin: makeMaterial("#75432e", 0.84),
  enemySkin: makeMaterial("#573124", 0.86),
  enemyCloth: makeMaterial("#591f1c", 0.92),
  black: makeMaterial("#211613", 0.92),
};

function makeMaterial(color, roughness, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(parent, geometry, material, position, scale, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, material, position, scale, rotation) {
  return addMesh(
    parent,
    new THREE.BoxGeometry(1, 1, 1),
    material,
    position,
    scale,
    rotation,
  );
}

function addSphere(parent, material, position, scale, rotation) {
  return addMesh(
    parent,
    new THREE.SphereGeometry(1, 12, 9),
    material,
    position,
    scale,
    rotation,
  );
}

function addCylinder(parent, material, position, radiusTop, radiusBottom, height, segments = 8) {
  return addMesh(
    parent,
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material,
    position,
    [1, 1, 1],
  );
}

function addArena() {
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 48),
    makeMaterial("#54392b", 1),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  scene.add(floor);

  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 4.8, 0.24, 48),
    materials.stone,
  );
  dais.position.set(0, 0.04, -0.15);
  scene.add(dais);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.025, 5, 56),
    materials.bronze,
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.set(0, 0.17, -0.15);
  scene.add(innerRing);

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const mark = addBox(
      scene,
      materials.darkBronze,
      [Math.cos(angle) * 2.55, 0.17, Math.sin(angle) * 2.55 - 0.15],
      [0.12, 0.025, 0.34],
      [0, -angle, 0],
    );
    mark.rotation.y = -angle;
  }

  for (const x of [-4.3, 4.3]) {
    const pillar = new THREE.Group();
    pillar.position.set(x, 0, -2.7);
    scene.add(pillar);
    addCylinder(pillar, materials.darkStone, [0, 1.7, 0], 0.52, 0.65, 3.4, 8);
    addCylinder(pillar, materials.litStone, [0, 3.45, 0], 0.76, 0.76, 0.24, 8);
    addCylinder(pillar, materials.darkBronze, [0, 3.66, 0], 0.58, 0.58, 0.16, 8);
    addBox(pillar, materials.bronze, [0, 2.05, 0.48], [0.12, 1.2, 0.04]);
    for (let band = 0; band < 3; band += 1) {
      addCylinder(
        pillar,
        materials.darkBronze,
        [0, 0.74 + band * 0.14, 0],
        0.67,
        0.67,
        0.055,
        8,
      );
    }
  }

  for (let i = 0; i < 7; i += 1) {
    const mesa = addMesh(
      scene,
      new THREE.ConeGeometry(1, 2.8 + (i % 3) * 0.6, 5),
      i % 2 ? materials.darkStone : materials.stone,
      [-7 + i * 2.35, 1, -8 - (i % 2)],
      [1.4, 1, 0.8],
      [0, i * 0.43, 0],
    );
  }

  for (let i = 0; i < 5; i += 1) {
    const archPost = new THREE.Group();
    archPost.position.set(-3.2 + i * 1.6, 0, -5.3);
    scene.add(archPost);
    addBox(archPost, materials.darkStone, [0, 1.3, 0], [0.24, 2.6, 0.25]);
    addBox(archPost, materials.stone, [0, 2.64, 0], [0.38, 0.16, 0.34]);
  }
}

function addPatternBand(parent, y, width, material, count = 5) {
  for (let i = 0; i < count; i += 1) {
    const x = ((i / (count - 1)) - 0.5) * width;
    addBox(parent, material, [x, y, 0.26], [0.09, 0.17, 0.055], [0, 0, Math.PI / 4]);
    addSphere(parent, material, [x, y, 0.25], [0.045, 0.045, 0.045]);
  }
}

function createWarrior({ enemy = false, x, z, rotation }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const skin = enemy ? materials.enemySkin : materials.playerSkin;
  const cloth = enemy ? materials.enemyCloth : materials.playerCloth;
  const armor = enemy ? materials.darkBronze : materials.bronze;
  const frontZ = 0.25;

  addBox(group, cloth, [0, 1.49, 0], [0.83, 0.92, 0.47]);
  addBox(group, armor, [0, 1.35, frontZ], [0.88, 0.14, 0.53]);
  addBox(group, materials.gold, [0, 1.35, 0.53], [0.64, 0.045, 0.035]);
  addPatternBand(group, 1.64, 0.57, materials.gold, 5);

  addSphere(group, skin, [0, 2.18, 0.01], [0.24, 0.3, 0.23]);
  addCylinder(group, skin, [0, 1.98, 0.02], 0.15, 0.18, 0.26, 10);
  addSphere(group, materials.black, [0, 2.29, 0.205], [0.19, 0.07, 0.07]);
  addBox(group, materials.gold, [0, 2.29, 0.265], [0.18, 0.025, 0.018]);

  for (const side of [-1, 1]) {
    addSphere(
      group,
      armor,
      [side * 0.48, 1.84, 0.01],
      enemy ? [0.31, 0.22, 0.29] : [0.27, 0.2, 0.25],
      [0, 0, side * 0.14],
    );
    addBox(group, materials.gold, [side * 0.48, 1.69, 0.22], [0.3, 0.055, 0.08]);

    const arm = new THREE.Group();
    arm.position.set(side * 0.53, 1.47, 0.02);
    arm.rotation.z = side * -0.16;
    group.add(arm);
    addCylinder(arm, skin, [0, -0.26, 0], 0.13, 0.16, 0.48, 9);
    addSphere(arm, skin, [0, -0.51, 0.04], [0.15, 0.14, 0.15]);
    addBox(arm, armor, [0, -0.31, 0.12], [0.25, 0.23, 0.1], [0, 0, 0.12]);
    addBox(arm, materials.gold, [0, -0.31, 0.18], [0.16, 0.04, 0.025]);
  }

  addBox(group, armor, [0, 1.07, 0.12], [0.82, 0.16, 0.55]);
  addBox(group, materials.gold, [0, 1.07, 0.4], [0.72, 0.04, 0.04]);

  if (enemy) {
    addSphere(group, armor, [0, 2.35, -0.02], [0.28, 0.13, 0.28]);
    for (const side of [-1, 1]) {
      addMesh(
        group,
        new THREE.ConeGeometry(0.13, 0.48, 6),
        materials.gold,
        [side * 0.28, 2.46, 0],
        [1, 1, 1],
        [0, 0, side * -0.6],
      );
    }
    addBox(group, materials.gold, [0, 2.21, 0.19], [0.44, 0.07, 0.12]);
  } else {
    addCylinder(group, cloth, [0, 2.38, -0.05], 0.16, 0.24, 0.32, 8);
    addBox(group, materials.gold, [0, 2.28, 0.02], [0.53, 0.09, 0.38]);
    addSphere(group, materials.bronze, [0, 2.39, 0.02], [0.28, 0.17, 0.26]);
    addBox(group, materials.gold, [0, 2.38, 0.25], [0.4, 0.035, 0.025]);
    for (let i = -1; i <= 1; i += 1) {
      addSphere(group, materials.darkBronze, [i * 0.12, 2.38, 0.27], [0.025, 0.025, 0.025]);
    }
  }

  return group;
}

addArena();
createWarrior({ x: -0.92, z: 1.35, rotation: 0.68 });
createWarrior({ enemy: true, x: 0.72, z: -0.32, rotation: -0.42 });

function render() {
  const width = mount.clientWidth;
  const height = mount.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.x = width < height ? 0.12 : 0;
  camera.position.y = width < height ? 3.0 : 2.85;
  camera.position.z = width < height ? 12.4 : 10.8;
  camera.lookAt(0, 1.65, -0.1);
  renderer.render(scene, camera);
}

const resizeObserver = new ResizeObserver(render);
resizeObserver.observe(mount);
window.addEventListener("orientationchange", render);
