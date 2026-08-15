import * as THREE from 'three';
import { GROUND_Y } from './materials.js';
import { buildFrontStairs, hipRoof, pyramidalRoof, xieshanRoof } from './roofs.js';
import { VoxelBuilder } from './voxelBuilder.js';

function linspace(start, end, count) {
  if (count <= 1) return [start];
  const arr = [];
  for (let i = 0; i < count; i += 1) {
    arr.push(start + ((end - start) * i) / (count - 1));
  }
  return arr;
}

function addPlatform(b, { cx = 0, cz = 0, width = 20, depth = 14, height = 2.2 }) {
  b.box('stoneBase', cx, GROUND_Y, cz, width, height, depth);

  const topW = width - 2.4;
  const topD = depth - 2.4;
  const capH = 0.38;
  b.box('stoneLight', cx, GROUND_Y + height, cz, topW, capH, topD);

  return {
    topY: GROUND_Y + height + capH,
    topW,
    topD,
  };
}

function addPost(b, x, baseY, z, h) {
  b.box('columnRed', x, baseY + 0.1, z, 0.85, h - 0.2, 0.85);
  b.box('woodDark', x, baseY + h - 0.45, z, 1.18, 0.45, 1.18);
}

function addColumns(b, { cx, cz, baseY, width, depth, height }) {
  const inset = 0.62;
  const halfW = width / 2;
  const halfD = depth / 2;
  const frontCount = Math.max(4, Math.floor(width / 3.4) + 1);
  const frontXs = linspace(-halfW + inset, halfW - inset, frontCount);

  for (const x of frontXs) {
    addPost(b, cx + x, baseY, cz - halfD + inset, height);
    addPost(b, cx + x, baseY, cz + halfD - inset, height);
  }

  const sideCount = Math.max(2, Math.floor((depth - 3) / 4.2) + 1);
  const sideZs = linspace(-halfD + 2.0, halfD - 2.0, sideCount);
  for (const z of sideZs) {
    addPost(b, cx - halfW + inset, baseY, cz + z, height);
    addPost(b, cx + halfW - inset, baseY, cz + z, height);
  }
}

function addDougongRow(b, { cx, cz, baseY, width, depth, height }) {
  const y1 = baseY + height - 0.72;
  const y2 = baseY + height - 1.3;
  const halfW = width / 2 - 0.15;
  const halfD = depth / 2 - 0.15;

  // 柱头铺作：沿着四个立面排布的小斗拱块
  for (let x = -halfW + 0.8; x <= halfW - 0.8; x += 1.75) {
    b.box('woodDark', cx + x, y1, cz - halfD - 0.12, 0.9, 0.55, 0.7);
    b.box('woodDark', cx + x, y2, cz - halfD - 0.12, 0.62, 0.55, 0.62);
    b.box('woodDark', cx + x, y1, cz + halfD + 0.12, 0.9, 0.55, 0.7);
    b.box('woodDark', cx + x, y2, cz + halfD + 0.12, 0.62, 0.55, 0.62);
  }
  for (let z = -halfD + 0.8; z <= halfD - 0.8; z += 1.75) {
    b.box('woodDark', cx - halfW - 0.12, y1, cz + z, 0.7, 0.55, 0.9);
    b.box('woodDark', cx - halfW - 0.12, y2, cz + z, 0.62, 0.55, 0.62);
    b.box('woodDark', cx + halfW + 0.12, y1, cz + z, 0.7, 0.55, 0.9);
    b.box('woodDark', cx + halfW + 0.12, y2, cz + z, 0.62, 0.55, 0.62);
  }
}

function addDoor(b, { cx = 0, baseY, z, width, height, depth = 0.55 }) {
  b.box('woodDark', cx, baseY + 0.55, z, width, height, depth);
  b.box('woodLight', cx, baseY + 0.78, z, width - 1.15, height - 0.85, depth * 0.55);
  b.box('gold', cx, baseY + height * 0.5, z, 0.16, height * 0.72, depth * 0.75);
}

function addWindow(b, { cx = 0, baseY, z, width = 2.4, height = 2.5, depth = 0.45 }) {
  b.box('woodDark', cx, baseY + 1.7, z, width + 0.55, height + 0.55, depth + 0.12);
  b.box('window', cx, baseY + 1.85, z, width, height, depth);
  b.box('woodDark', cx, baseY + 1.85 + height / 2, z, width + 0.2, 0.2, depth + 0.2);
  b.box('woodDark', cx, baseY + 1.85, z, 0.22, height + 0.2, depth + 0.2);
}

function addLantern(b, x, y, z, s = 0.92) {
  b.box('gold', x, y - 0.85, z, 0.3, 0.55, 0.3);
  b.box('woodDark', x, y + 0.42, z, 0.62, 0.22, 0.62);
  b.box('lantern', x, y, z, s, s * 1.05, s);
  b.box('gold', x, y - s * 0.72, z, s * 0.55, 0.16, s * 0.55);
}

function hallBody(b, {
  cx = 0,
  cz = 0,
  baseY = 3,
  width = 20,
  depth = 12,
  height = 6,
  doorW = 4.4,
  doorH = 4.8,
  frontDoor = true,
  backDoor = true,
  windowGap = 6.0,
}) {
  const halfW = width / 2;
  const halfD = depth / 2;

  // 红墙主体，比立柱略微内收，让柱子突出于墙面
  b.box('wallRed', cx, baseY + 0.28, cz, width - 1.15, height - 0.55, depth - 1.15);

  addColumns(b, { cx, cz, baseY, width, depth, height });
  addDougongRow(b, { cx, cz, baseY, width, depth, height });

  const frontZ = cz - halfD - 0.16;
  const backZ = cz + halfD + 0.16;

  if (frontDoor) {
    addDoor(b, { cx, baseY, z: frontZ, width: doorW, height: doorH });
  }
  if (backDoor) {
    addDoor(b, { cx, baseY, z: backZ, width: Math.max(doorW - 1.2, 2.2), height: doorH - 0.9 });
  }

  const windowXs = [-windowGap, windowGap].filter((v) => Math.abs(v) < halfW - 2.2);
  for (const wx of windowXs) {
    addWindow(b, { cx: cx + wx, baseY, z: frontZ, width: 2.35, height: 2.45 });
    addWindow(b, { cx: cx + wx, baseY, z: backZ, width: 2.35, height: 2.45 });
  }

  // 额枋：墙顶一圈深色木梁
  b.box('woodDark', cx, baseY + height - 0.38, cz - halfD, width + 0.35, 0.5, 0.85);
  b.box('woodDark', cx, baseY + height - 0.38, cz + halfD, width + 0.35, 0.5, 0.85);
  b.box('woodDark', cx - halfW, baseY + height - 0.38, cz, 0.85, 0.5, depth + 0.35);
  b.box('woodDark', cx + halfW, baseY + height - 0.38, cz, 0.85, 0.5, depth + 0.35);
}

function addBalustrade(b, { cx, cz, y, w, d, gapFront = 0, gapBack = 0 }) {
  const halfW = w / 2;
  const halfD = d / 2;

  const edges = [
    { x0: -halfW, x1: halfW, z0: -halfD, z1: -halfD, gap: gapFront },
    { x0: -halfW, x1: halfW, z0: halfD, z1: halfD, gap: gapBack },
    { x0: -halfW, x1: -halfW, z0: -halfD, z1: halfD, gap: 0 },
    { x0: halfW, x1: halfW, z0: -halfD, z1: halfD, gap: 0 },
  ];

  for (const edge of edges) {
    const alongX = edge.z0 === edge.z1;
    const from = alongX ? edge.x0 : edge.z0;
    const to = alongX ? edge.x1 : edge.z1;
    const gap = edge.gap;
    const length = to - from;
    const count = Math.max(2, Math.floor((length - gap - 1) / 2) + 1);
    const mid = (from + to) / 2;

    for (let i = 0; i < count; i += 1) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const p = from + gap / 2 + (length - gap) * t;
      const px = cx + (alongX ? p : edge.x0);
      const pz = cz + (alongX ? edge.z0 : p);
      b.box('white', px, y, pz, 0.5, 1.05, 0.5);
    }

    if (alongX) {
      b.box('white', cx + mid, y + 0.82, cz + edge.z0, length - gap + 0.6, 0.22, 0.28);
    } else {
      b.box('white', cx + edge.x0, y + 0.82, cz + mid, 0.28, 0.22, length + 0.6);
    }
  }
}




// ------------------------------ 主殿 · 庑殿顶 ------------------------------

export function buildMainHall(scene, x = 0, z = 0) {
  const group = new THREE.Group();
  group.name = '主殿 · 庑殿顶';
  const b = new VoxelBuilder(group);

  const width = 26;
  const depth = 18;
  const platform = addPlatform(b, { cx: 0, cz: 0, width: 38, depth: 28, height: 2.65 });
  const wallH = 7.4;
  const baseY = platform.topY;
  const roofBaseY = baseY + wallH - 0.55;

  hallBody(b, {
    baseY,
    width,
    depth,
    height: wallH,
    doorW: 4.9,
    doorH: 5.6,
    windowGap: 8.4,
  });

  hipRoof(b, {
    yBase: roofBaseY,
    width,
    depth,
    overhang: 3.8,
    height: 5.3,
    layers: 13,
    tile: 'roofGold',
    trim: 'trimDark',
    corner: 'trimGold',
    ridge: 'trimDark',
    ridgeCap: 'trimGold',
  });

  const frontZ = -depth / 2 - 0.55;
  addLantern(b, -6.4, baseY + wallH - 2.4, frontZ);
  addLantern(b, 6.4, baseY + wallH - 2.4, frontZ);
  addLantern(b, -6.4, baseY + wallH - 2.4, -frontZ, 0.78);
  addLantern(b, 6.4, baseY + wallH - 2.4, -frontZ, 0.78);

  buildFrontStairs(b, {
    cx: 0,
    edgeZ: -platform.topD / 2,
    groundY: GROUND_Y,
    topY: baseY,
    width: 9,
    steps: 6,
    treadDepth: 1.0,
  });

  addBalustrade(b, {
    cx: 0,
    cz: 0,
    y: baseY,
    w: platform.topW,
    d: platform.topD,
    gapFront: 10.8,
  });

  group.position.set(x, 0, z);
  scene.add(group);
  b.build();
  return group;
}

// ------------------------------ 配殿 · 歇山顶 ------------------------------

export function buildSideHall(scene, x, z, rotationY) {
  const group = new THREE.Group();
  group.name = '配殿 · 歇山顶';
  const b = new VoxelBuilder(group);

  const width = 13;
  const depth = 9.5;
  const platform = addPlatform(b, { width: 17.5, depth: 14, height: 1.45 });
  const wallH = 5.0;
  const baseY = platform.topY;
  const roofBaseY = baseY + wallH - 0.5;

  hallBody(b, {
    baseY,
    width,
    depth,
    height: wallH,
    doorW: 3.3,
    doorH: 3.8,
    windowGap: 4.4,
  });

  xieshanRoof(b, {
    yBase: roofBaseY,
    width,
    depth,
    overhang: 2.7,
    height: 4.4,
    tile: 'roofGreen',
    trim: 'trimDark',
    corner: 'trimGold',
  });

  const frontZ = -depth / 2 - 0.5;
  addLantern(b, -3.6, baseY + wallH - 1.9, frontZ, 0.72);
  addLantern(b, 3.6, baseY + wallH - 1.9, frontZ, 0.72);

  buildFrontStairs(b, {
    edgeZ: -platform.topD / 2,
    groundY: GROUND_Y,
    topY: baseY,
    width: 5.2,
    steps: 4,
    treadDepth: 0.9,
  });

  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  scene.add(group);
  b.build();
  return group;
}

// ------------------------------ 山门 · 歇山顶 ------------------------------

export function buildGate(scene, x = 0, z = -42) {
  const group = new THREE.Group();
  group.name = '山门 · 歇山顶';
  const b = new VoxelBuilder(group);

  const width = 16;
  const depth = 8;
  const platform = addPlatform(b, { width: 22, depth: 13, height: 1.55 });
  const wallH = 5.2;
  const baseY = platform.topY;
  const roofBaseY = baseY + wallH - 0.5;
  const halfW = width / 2;
  const halfD = depth / 2;

  // 三开间门屋：中间正门 + 两侧稍间门洞
  hallBody(b, {
    baseY,
    width,
    depth,
    height: wallH,
    doorW: 3.4,
    doorH: 4.3,
    windowGap: 99,
  });

  const frontZ = -halfD - 0.18;
  const backZ = halfD + 0.18;
  for (const sx of [-1, 1]) {
    addDoor(b, { cx: sx * 5.1, baseY, z: frontZ, width: 2.2, height: 3.2, depth: 0.5 });
    addDoor(b, { cx: sx * 5.1, baseY, z: backZ, width: 2.2, height: 3.2, depth: 0.5 });
  }

  // 门匾
  b.box('gold', 0, baseY + wallH - 1.6, frontZ, 3.7, 1.0, 0.28);
  b.box('gold', 0, baseY + wallH - 1.6, backZ, 3.7, 1.0, 0.28);

  xieshanRoof(b, {
    yBase: roofBaseY,
    width,
    depth,
    overhang: 2.9,
    height: 4.5,
    tile: 'roofGreen',
    trim: 'trimDark',
    corner: 'trimGold',
  });

  addLantern(b, -5.7, baseY + wallH - 1.9, frontZ - 0.4, 0.85);
  addLantern(b, 5.7, baseY + wallH - 1.9, frontZ - 0.4, 0.85);

  buildFrontStairs(b, {
    edgeZ: -platform.topD / 2,
    groundY: GROUND_Y,
    topY: baseY,
    width: 8,
    steps: 4,
    treadDepth: 0.95,
  });
  buildFrontStairs(b, {
    edgeZ: platform.topD / 2,
    groundY: GROUND_Y,
    topY: baseY,
    width: 8,
    steps: 4,
    treadDepth: 0.95,
    outward: 1,
  });

  group.position.set(x, 0, z);
  scene.add(group);
  b.build();
  return group;
}

// ------------------------------ 钟鼓楼 · 攒尖顶二层楼阁 ------------------------------

function towerBody(b, { baseY, width = 8, depth = 8, height = 5.5 }) {
  const halfW = width / 2;
  const halfD = depth / 2;
  b.box('wallRed', 0, baseY + 0.25, 0, width - 1.0, height - 0.5, depth - 1.0);
  addColumns(b, { cx: 0, cz: 0, baseY, width, depth, height });
  addDougongRow(b, { cx: 0, cz: 0, baseY, width, depth, height });

  for (const sz of [-1, 1]) {
    addDoor(b, { baseY, z: sz * (halfD + 0.16), width: 2.3, height: 3.2, depth: 0.5 });
  }
  for (const sx of [-1, 1]) {
    b.box('woodDark', sx * (halfW + 0.16), baseY + 0.7, 0, 0.5, 3.1, 2.2);
    b.box('window', sx * (halfW + 0.16), baseY + 1.55, 0, 0.32, 1.5, 1.5);
  }

  b.box('woodDark', 0, baseY + height - 0.38, -halfD, width + 0.35, 0.5, 0.85);
  b.box('woodDark', 0, baseY + height - 0.38, halfD, width + 0.35, 0.5, 0.85);
  b.box('woodDark', -halfW, baseY + height - 0.38, 0, 0.85, 0.5, depth + 0.35);
  b.box('woodDark', halfW, baseY + height - 0.38, 0, 0.85, 0.5, depth + 0.35);
}

export function buildBellTower(scene, x, z, label) {
  const group = new THREE.Group();
  group.name = `${label} · 攒尖顶`;
  const b = new VoxelBuilder(group);

  const platform = addPlatform(b, { width: 14, depth: 14, height: 1.2 });
  const lowerWallH = 5.8;
  const lowerBaseY = platform.topY;
  const lowerRoofBaseY = lowerBaseY + lowerWallH - 0.45;
  const lowerRoofH = 3.8;

  towerBody(b, { baseY: lowerBaseY, width: 9, depth: 9, height: lowerWallH });

  pyramidalRoof(b, {
    yBase: lowerRoofBaseY,
    width: 9,
    depth: 9,
    overhang: 2.6,
    height: lowerRoofH,
    layers: 10,
    tile: 'roofGreen',
    trim: 'trimDark',
    corner: 'trimGold',
  });

  // 上层小阁，嵌在下层攒尖顶之上
  const upperBaseY = lowerRoofBaseY + lowerRoofH - 0.85;
  const upperWallH = 3.5;
  towerBody(b, { baseY: upperBaseY, width: 5.2, depth: 5.2, height: upperWallH });

  pyramidalRoof(b, {
    yBase: upperBaseY + upperWallH - 0.42,
    width: 5.2,
    depth: 5.2,
    overhang: 2.0,
    height: 3.2,
    layers: 9,
    tile: 'roofGreen',
    trim: 'trimDark',
    corner: 'trimGold',
  });

  group.position.set(x, 0, z);
  scene.add(group);
  b.build();
  return group;
}
