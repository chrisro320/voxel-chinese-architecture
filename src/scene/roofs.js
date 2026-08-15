import * as THREE from 'three';

function _lerp(a, b, t) {
  return a + (b - a) * t;
}

function roofSlab(b, tileKey, trimKey, cx, y, cz, w, d, color = null) {
  const sy = 0.55;
  b.box(tileKey, cx, y, cz, w, sy, d, color);

  if (w > 2.1) {
    b.box(trimKey, cx, y + 0.02, cz - d / 2, w - 0.7, 0.62, 0.52);
    b.box(trimKey, cx, y + 0.02, cz + d / 2, w - 0.7, 0.62, 0.52);
  }
  if (d > 2.1) {
    b.box(trimKey, cx - w / 2, y + 0.02, cz, 0.52, 0.62, d - 0.7);
    b.box(trimKey, cx + w / 2, y + 0.02, cz, 0.52, 0.62, d - 0.7);
  }
}

function gableSlab(b, tileKey, trimKey, cx, y, cz, w, d, color = null) {
  const sy = 0.55;
  b.box(tileKey, cx, y, cz, w, sy, d, color);
  if (w > 2.1) {
    b.box(trimKey, cx, y + 0.02, cz - d / 2, w - 0.7, 0.62, 0.52);
    b.box(trimKey, cx, y + 0.02, cz + d / 2, w - 0.7, 0.62, 0.52);
  }
}

/**
 * 庑殿顶（四面坡，用于主殿）：
 * 通过多层逐步收拢的薄片模拟曲面坡顶，底层出檐明显，
 * 四角再补一组向外、向上递进的戗脊块，形成“飞檐翘角”的体素效果。
 */
export function hipRoof(b, {
  cx = 0,
  cz = 0,
  yBase = 0,
  width = 20,
  depth = 12,
  overhang = 3.2,
  height = 5,
  layers = 13,
  tile = 'roofGold',
  trim = 'trimDark',
  corner = 'trimGold',
  ridge = 'trimDark',
  ridgeCap = 'trimGold',
} = {}) {
  const W = width + overhang * 2;
  const D = depth + overhang * 2;
  const ridgeW = Math.max(width - depth * 0.9, 2.8);

  // 檐口下的一圈深色连檐，让屋面与墙体自然过渡
  b.box('woodDark', cx, yBase - 0.42, cz, W + 0.45, 0.55, D + 0.45);

  for (let i = 0; i < layers; i += 1) {
    const t = i / (layers - 1);
    const y = yBase + height * Math.pow(t, 1.45); // 下部缓、上部陡的凹曲屋面
    const k = Math.pow(t, 1.18);
    const w = _lerp(W, ridgeW, k);
    const d = _lerp(D, 1.05, k);
    roofSlab(b, tile, trim, cx, y, cz, w, d, i % 3 === 0 ? 0xe8bd4e : null);
  }

  const topY = yBase + height;
  b.box(ridge, cx, topY, cz, ridgeW + 1.15, 0.72, 1.28);
  b.box(ridgeCap, cx - ridgeW / 2 - 0.1, topY + 0.62, cz, 0.78, 0.95, 0.92);
  b.box(ridgeCap, cx + ridgeW / 2 + 0.1, topY + 0.62, cz, 0.78, 0.95, 0.92);

  cornerTips(b, cx, cz, yBase, W / 2, D / 2, corner);
}

/**
 * 歇山顶（用于山门与配殿）：
 * 下段是向四面展开的庑殿式檐口，上段收成居中的悬山/硬山式
 * 高脊，并在两侧补山花板。体素化后仍有清晰的“歇山”层次。
 */
export function xieshanRoof(b, {
  cx = 0,
  cz = 0,
  yBase = 0,
  width = 18,
  depth = 9,
  overhang = 2.8,
  height = 4.6,
  tile = 'roofGreen',
  trim = 'trimDark',
  corner = 'trimGold',
  ridge = 'trimDark',
} = {}) {
  const W = width + overhang * 2;
  const D = depth + overhang * 2;
  const upperW = W * 0.62;
  const upperD = D * 0.58;
  const lowerH = height * 0.42;
  const upperH = height * 0.58;
  const lowerLayers = 6;
  const upperLayers = 8;

  b.box('woodDark', cx, yBase - 0.4, cz, W + 0.4, 0.5, D + 0.4);

  // 下段：四面坡檐
  for (let i = 0; i < lowerLayers; i += 1) {
    const t = i / (lowerLayers - 1);
    const y = yBase + lowerH * Math.pow(t, 1.35);
    const k = Math.pow(t, 1.12);
    roofSlab(b, tile, trim, cx, y, cz, _lerp(W, upperW, k), _lerp(D, upperD, k));
  }

  const midY = yBase + lowerH;

  // 两侧山花板
  b.box('wallDeep', cx - upperW / 2, midY - 0.15, cz, 0.5, upperH + 0.35, upperD * 0.88);
  b.box('wallDeep', cx + upperW / 2, midY - 0.15, cz, 0.5, upperH + 0.35, upperD * 0.88);

  // 上段：居中高脊屋面
  for (let i = 0; i < upperLayers; i += 1) {
    const t = i / (upperLayers - 1);
    const y = midY + upperH * Math.pow(t, 1.3);
    const d = _lerp(upperD, 0.9, Math.pow(t, 1.08));
    gableSlab(b, tile, trim, cx, y, cz, upperW, d);
  }

  const topY = yBase + height;
  b.box(ridge, cx, topY, cz, upperW + 0.9, 0.68, 1.2);
  b.box(corner, cx - upperW / 2 - 0.1, topY + 0.6, cz, 0.72, 0.9, 0.85);
  b.box(corner, cx + upperW / 2 + 0.1, topY + 0.6, cz, 0.72, 0.9, 0.85);

  cornerTips(b, cx, cz, yBase, W / 2, D / 2, corner);
}

/**
 * 攒尖顶（用于钟鼓楼/塔）：
 * 方形平面逐层收拢到顶，最后用金色宝顶收头。
 */
export function pyramidalRoof(b, {
  cx = 0,
  cz = 0,
  yBase = 0,
  width = 8,
  depth = 8,
  overhang = 2.6,
  height = 3.8,
  layers = 10,
  tile = 'roofGreen',
  trim = 'trimDark',
  corner = 'trimGold',
  finial = 'gold',
} = {}) {
  const W = width + overhang * 2;
  const D = depth + overhang * 2;

  b.box('woodDark', cx, yBase - 0.38, cz, W + 0.4, 0.48, D + 0.4);

  for (let i = 0; i < layers; i += 1) {
    const t = i / (layers - 1);
    const y = yBase + height * Math.pow(t, 1.4);
    const k = Math.pow(t, 1.15);
    roofSlab(b, tile, trim, cx, y, cz, _lerp(W, 0.85, k), _lerp(D, 0.85, k));
  }

  const topY = yBase + height;
  b.box(finial, cx, topY, cz, 0.95, 1.35, 0.95);
  b.box(finial, cx, topY + 1.3, cz, 0.62, 0.9, 0.62);
  b.box(finial, cx, topY + 2.1, cz, 0.36, 0.75, 0.36);

  cornerTips(b, cx, cz, yBase, W / 2, D / 2, corner);
}

function cornerTips(b, cx, cz, yBase, halfW, halfD, key) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(key, cx + sx * (halfW + 0.5), yBase + 0.16, cz + sz * (halfD + 0.5), 0.72, 0.56, 0.72);
      b.box(key, cx + sx * (halfW + 1.05), yBase + 0.78, cz + sz * (halfD + 1.05), 0.6, 0.52, 0.6);
      b.box(key, cx + sx * (halfW + 1.55), yBase + 1.35, cz + sz * (halfD + 1.55), 0.46, 0.48, 0.46);
    }
  }
}

/**
 * 前端台阶：从地面开始逐级叠高，体素台阶与平台前沿贴合。
 */
export function buildFrontStairs(b, {
  cx = 0,
  edgeZ = 0,       // 平台前沿 z
  groundY = 0.45,
  topY = 2.2,
  width = 7,
  steps = 5,
  treadDepth = 0.9,
  material = 'stoneLight',
  rail = 'white',
  outward = -1,    // -1：台阶向 -z（正面/南方）延伸；1：向 +z 延伸
} = {}) {
  const stepH = (topY - groundY) / steps;

  for (let i = 0; i < steps; i += 1) {
    const h = stepH * (i + 1);
    const z = edgeZ + outward * (i + 0.5) * treadDepth;
    b.box(material, cx, groundY, z, width, h, treadDepth);

    // 石栏杆小柱，强化台阶边界
    b.box(rail, cx - width / 2 - 0.25, groundY + h, z, 0.42, 0.85, 0.42);
    b.box(rail, cx + width / 2 + 0.25, groundY + h, z, 0.42, 0.85, 0.42);
  }
}
