import * as THREE from "three";

const mount = document.querySelector("#scene");
const shell = document.querySelector(".game-shell");
const startButton = document.querySelector("#start-button");
const attackButton = document.querySelector("#attack-button");
const attackLabel = document.querySelector("#attack-label");
const blockButton = document.querySelector("#block-button");
const dodgeButton = document.querySelector("#dodge-button");
const combatHud = document.querySelector("#combat-hud");
const combatControls = document.querySelector("#combat-controls");
const combatStatus = document.querySelector("#combat-status");
const resultScreen = document.querySelector("#result-screen");
const resultTitle = document.querySelector("#result-title");
const resultCopy = document.querySelector("#result-copy");
const restartButton = document.querySelector("#restart-button");
const playerHealthValue = document.querySelector("#player-health-value");
const enemyHealthValue = document.querySelector("#enemy-health-value");
const playerHealthTrack = document.querySelector("#player-health-track");
const enemyHealthTrack = document.querySelector("#enemy-health-track");
const playerHealthFill = document.querySelector("#player-health-fill");
const enemyHealthFill = document.querySelector("#enemy-health-fill");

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
  const arms = [];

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
    arms.push(arm);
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

  return {
    group,
    arms,
    homePosition: group.position.clone(),
    homeRotation: group.rotation.clone(),
  };
}

addArena();
const player = createWarrior({ x: -0.92, z: 1.35, rotation: 0.68 });
const enemy = createWarrior({ enemy: true, x: 0.72, z: -0.32, rotation: -0.42 });

const PLAYER_MAX_HEALTH = 100;
const ENEMY_MAX_HEALTH = 100;
const PLAYER_DAMAGE = 18;
const ENEMY_DAMAGE = 14;
const PLAYER_ATTACK_COOLDOWN = 1.1;
const PUNCH_DURATION = 0.56;
const PUNCH_HIT_TIME = 0.23;
const BLOCK_DAMAGE_MULTIPLIER = 0.25;
const DODGE_DURATION = 0.65;
const DODGE_INVULNERABILITY = 1.05;
const DODGE_COOLDOWN = 2.35;

let playerHealth = PLAYER_MAX_HEALTH;
let enemyHealth = ENEMY_MAX_HEALTH;
let combatStarted = false;
let combatOver = false;
let playerBlocking = false;
let nextPlayerAttack = 0;
let dodgeUntil = 0;
let dodgeCooldownUntil = 0;
let dodgeStartedAt = null;
let playerPunchAt = null;
let playerImpactResolved = false;
let playerHitAt = null;
let enemyHitAt = null;
let enemyPhase = "waiting";
let enemyPhaseTime = 0;
let enemyPunchAt = null;
let enemyImpactResolved = false;
let lastFrameTime = 0;
let cameraShakeAt = null;
const cameraHome = new THREE.Vector3();

function setCombatStatus(message) {
  combatStatus.textContent = message;
}

function updateHealthBars() {
  playerHealthValue.textContent = String(playerHealth);
  enemyHealthValue.textContent = String(enemyHealth);
  playerHealthFill.style.width = `${playerHealth}%`;
  enemyHealthFill.style.width = `${enemyHealth}%`;
  playerHealthFill.classList.toggle("low-health", playerHealth <= 30);
  enemyHealthFill.classList.toggle("low-health", enemyHealth <= 30);
  playerHealthTrack.setAttribute("aria-valuenow", String(playerHealth));
  enemyHealthTrack.setAttribute("aria-valuenow", String(enemyHealth));
}

function finishCombat(outcome, message) {
  combatOver = true;
  enemyPhase = "finished";
  attackButton.disabled = true;
  blockButton.disabled = true;
  dodgeButton.disabled = true;
  playerBlocking = false;
  blockButton.classList.remove("active");
  blockButton.setAttribute("aria-pressed", "false");
  attackLabel.textContent = "ENCOUNTER ENDED";
  setCombatStatus(message);
  resultTitle.textContent = outcome;
  resultCopy.textContent = message;
  resultScreen.setAttribute("aria-hidden", "false");
  shell.classList.add("ended");
}

function damageEnemy() {
  if (combatOver || enemyHealth === 0) return;
  enemyHealth = Math.max(0, enemyHealth - PLAYER_DAMAGE);
  enemyHitAt = performance.now() / 1000;
  cameraShakeAt = enemyHitAt;
  updateHealthBars();
  if (enemyHealth === 0) {
    finishCombat("Victory", "The Iron Warden is defeated.");
  } else {
    setCombatStatus("Your gauntlet strikes true.");
  }
}

function damagePlayer(now) {
  if (combatOver || playerHealth === 0) return;
  if (now <= dodgeUntil) {
    setCombatStatus("You evade the Warden's strike.");
    return;
  }

  const damage = playerBlocking
    ? Math.ceil(ENEMY_DAMAGE * BLOCK_DAMAGE_MULTIPLIER)
    : ENEMY_DAMAGE;
  playerHealth = Math.max(0, playerHealth - damage);
  playerHitAt = now;
  cameraShakeAt = now;
  updateHealthBars();
  if (playerHealth === 0) {
    finishCombat("Defeat", "The Wayfarer has fallen.");
  } else if (playerBlocking) {
    setCombatStatus(`Blocked! You take only ${damage} damage.`);
  } else {
    setCombatStatus("The Warden's strike lands.");
  }
}

function startCombat() {
  if (combatStarted) return;
  combatStarted = true;
  combatHud.setAttribute("aria-hidden", "false");
  combatControls.setAttribute("aria-hidden", "false");
  attackButton.disabled = false;
  blockButton.disabled = false;
  dodgeButton.disabled = false;
  enemyPhase = "waiting";
  enemyPhaseTime = 2.5;
  setCombatStatus("The Warden watches you.");
}

function attack() {
  if (!combatStarted || combatOver || playerBlocking) return;
  const now = performance.now() / 1000;
  if (now < nextPlayerAttack || now < dodgeUntil) return;
  nextPlayerAttack = now + PLAYER_ATTACK_COOLDOWN;
  playerPunchAt = now;
  playerImpactResolved = false;
  attackButton.disabled = true;
  attackLabel.textContent = "RECOVERING";
  setCombatStatus("The Wayfarer strikes.");
}

function startBlocking(event) {
  if (!combatStarted || combatOver || playerBlocking) return;
  event.preventDefault();
  playerBlocking = true;
  blockButton.classList.add("active");
  blockButton.setAttribute("aria-pressed", "true");
  attackButton.disabled = true;
  setCombatStatus("You brace behind your gauntlets.");
  if (event.pointerId !== undefined) blockButton.setPointerCapture(event.pointerId);
}

function stopBlocking() {
  if (!playerBlocking) return;
  playerBlocking = false;
  blockButton.classList.remove("active");
  blockButton.setAttribute("aria-pressed", "false");
  if (!combatOver && combatStarted) setCombatStatus("Guard lowered.");
}

function dodge() {
  if (!combatStarted || combatOver) return;
  const now = performance.now() / 1000;
  if (now < dodgeCooldownUntil) return;
  dodgeStartedAt = now;
  dodgeUntil = now + DODGE_INVULNERABILITY;
  dodgeCooldownUntil = now + DODGE_COOLDOWN;
  setCombatStatus("You slip aside.");
}

function restartCombat() {
  playerHealth = PLAYER_MAX_HEALTH;
  enemyHealth = ENEMY_MAX_HEALTH;
  combatOver = false;
  playerBlocking = false;
  nextPlayerAttack = 0;
  dodgeUntil = 0;
  dodgeCooldownUntil = 0;
  dodgeStartedAt = null;
  playerPunchAt = null;
  playerImpactResolved = false;
  playerHitAt = null;
  enemyHitAt = null;
  enemyPhase = "waiting";
  enemyPhaseTime = 2.5;
  enemyPunchAt = null;
  enemyImpactResolved = false;
  cameraShakeAt = null;
  attackLabel.textContent = "ATTACK";
  attackButton.disabled = false;
  blockButton.disabled = false;
  blockButton.classList.remove("active");
  blockButton.setAttribute("aria-pressed", "false");
  dodgeButton.disabled = false;
  dodgeButton.classList.remove("cooldown");
  dodgeButton.textContent = "DODGE";
  resultScreen.setAttribute("aria-hidden", "true");
  shell.classList.remove("ended");
  updateHealthBars();
  setCombatStatus("The Warden watches you.");
}

startButton.addEventListener("click", startCombat);
attackButton.addEventListener("click", attack);
blockButton.addEventListener("pointerdown", startBlocking);
blockButton.addEventListener("pointerup", stopBlocking);
blockButton.addEventListener("pointercancel", stopBlocking);
blockButton.addEventListener("lostpointercapture", stopBlocking);
dodgeButton.addEventListener("click", dodge);
restartButton.addEventListener("click", restartCombat);
window.addEventListener("blur", stopBlocking);

function resize() {
  const width = mount.clientWidth;
  const height = mount.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.x = width < height ? 0.12 : 0;
  camera.position.y = width < height ? 3.0 : 2.85;
  camera.position.z = width < height ? 12.4 : 10.8;
  camera.lookAt(0, 1.65, -0.1);
  cameraHome.copy(camera.position);
}

function pulse(now, startedAt, duration) {
  if (startedAt === null) return 0;
  const progress = (now - startedAt) / duration;
  if (progress < 0 || progress > 1) return 0;
  return Math.sin(progress * Math.PI);
}

function updateEnemy(delta, now) {
  const enemyArm = enemy.arms[1];
  if (enemyPhase === "waiting") {
    enemyPhaseTime -= delta;
    if (enemyPhaseTime <= 0) {
      enemyPhase = "preparing";
      enemyPhaseTime = 0.75;
      setCombatStatus("The Warden prepares a strike.");
    }
  } else if (enemyPhase === "preparing") {
    enemyArm.rotation.x = 0.4;
    enemyPhaseTime -= delta;
    if (enemyPhaseTime <= 0) {
      enemyPhase = "attacking";
      enemyPunchAt = now;
      enemyImpactResolved = false;
      setCombatStatus("The Warden attacks!");
    }
  } else if (enemyPhase === "attacking") {
    enemyArm.rotation.x = -1.05 * pulse(now, enemyPunchAt, PUNCH_DURATION);
    if (!enemyImpactResolved && now - enemyPunchAt >= PUNCH_HIT_TIME) {
      enemyImpactResolved = true;
      damagePlayer(now);
    }
    if (now - enemyPunchAt >= PUNCH_DURATION) {
      enemyPhase = "recovering";
      enemyPhaseTime = 0.8;
    }
  } else if (enemyPhase === "recovering") {
    enemyPhaseTime -= delta;
    if (enemyPhaseTime <= 0 && !combatOver) {
      enemyPhase = "waiting";
      enemyPhaseTime = 2.1;
    }
  }
}

function updateCombat(delta, now) {
  player.arms[0].rotation.x = 0;
  player.arms[1].rotation.x = 0;
  enemy.arms[0].rotation.x = 0;
  enemy.arms[1].rotation.x = 0;
  player.group.position.copy(player.homePosition);
  player.group.rotation.copy(player.homeRotation);
  enemy.group.position.copy(enemy.homePosition);
  enemy.group.rotation.copy(enemy.homeRotation);

  if (!combatStarted || combatOver) return;

  if (playerBlocking) {
    player.arms[0].rotation.x = -0.55;
    player.arms[1].rotation.x = -0.55;
  }

  const dodging = now < dodgeUntil;
  if (dodging) {
    player.group.position.x -= 0.42 * pulse(now, dodgeStartedAt, DODGE_DURATION);
    player.group.rotation.z += 0.13 * pulse(now, dodgeStartedAt, DODGE_DURATION);
  }

  if (playerPunchAt !== null) {
    player.arms[1].rotation.x = -1.15 * pulse(now, playerPunchAt, PUNCH_DURATION);
    player.group.position.x += 0.08 * pulse(now, playerPunchAt, PUNCH_DURATION);
    if (!playerImpactResolved && now - playerPunchAt >= PUNCH_HIT_TIME) {
      playerImpactResolved = true;
      if (!playerBlocking && !dodging) damageEnemy();
    }
    if (now - playerPunchAt >= PUNCH_DURATION) {
      playerPunchAt = null;
    }
  }

  if (playerHitAt !== null) {
    const hit = pulse(now, playerHitAt, 0.35);
    player.group.rotation.z = player.homeRotation.z + hit * 0.1;
  }

  if (enemyHitAt !== null) {
    const hit = pulse(now, enemyHitAt, 0.35);
    enemy.group.position.x += hit * 0.12;
    enemy.group.rotation.z = enemy.homeRotation.z + hit * 0.12;
  }

  if (!combatOver) updateEnemy(delta, now);

  if (!combatOver && now >= nextPlayerAttack) {
    attackButton.disabled = playerBlocking || dodging;
    attackLabel.textContent = "ATTACK";
  }

  if (!combatOver) {
    dodgeButton.disabled = now < dodgeCooldownUntil;
    dodgeButton.classList.toggle("cooldown", dodgeButton.disabled);
    dodgeButton.textContent = dodgeButton.disabled
      ? `DODGE ${Math.ceil(dodgeCooldownUntil - now)}`
      : "DODGE";
    if (now >= dodgeUntil && !playerBlocking && now >= nextPlayerAttack) {
      attackButton.disabled = false;
    }
  }

  if (cameraShakeAt !== null) {
    const shake = pulse(now, cameraShakeAt, 0.24);
    camera.position.x += Math.sin(now * 75) * shake * 0.055;
    camera.position.y += Math.cos(now * 67) * shake * 0.035;
  }
}

function animate(timestamp) {
  const now = timestamp / 1000;
  const delta = lastFrameTime === 0 ? 0 : Math.min(now - lastFrameTime, 0.05);
  lastFrameTime = now;
  camera.position.copy(cameraHome);
  updateCombat(delta, now);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(mount);
window.addEventListener("orientationchange", resize);
resize();
requestAnimationFrame(animate);
