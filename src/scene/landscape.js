import { GROUND_Y } from './materials.js';
import { VoxelBuilder } from './voxelBuilder.js';

// 轻量确定性随机数，保证每次刷新场景布局一致
function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

const GRASS_TONES = [0x6da653, 0x639b4b, 0x78b05e, 0x5c9346];
const PATH_TONES = [0xbdb49f, 0xb2a994, 0xc6bdaa, 0xaaa18c];
const PLAZA_TONES = [0xc7beaa, 0xbcb39e, 0xd0c8b5];

function paveRect(b, x0, z0, x1, z1, key = 'stonePath', tones = PATH_TONES) {
  const rng = mulberry32((x0 * 73 + z0 * 151 + key.length * 11) | 0);
  for (let px = Math.ceil(x0); px <= Math.floor(x1); px += 1) {
    for (let pz = Math.ceil(z0); pz <= Math.floor(z1); pz += 1) {
      b.box(key, px - 0.5, GROUND_Y, pz - 0.5, 1.01, 0.17, 1.01, pick(rng, tones));
    }
  }
}

function addTree(b, x, z, scale = 1) {
  const trunkH = 3.4 * scale;
  const trunkW = 1.1 * scale;
  b.box('woodDark', x, GROUND_Y, z, trunkW, trunkH, trunkW);

  const c1 = GROUND_Y + trunkH;
  b.box('foliage', x, c1, z, 4.8 * scale, 2.6 * scale, 4.8 * scale);
  b.box('foliageLight', x, c1 + 1.9 * scale, z, 3.4 * scale, 2.0 * scale, 3.4 * scale);
  b.box('foliage', x, c1 + 3.0 * scale, z, 2.2 * scale, 1.7 * scale, 2.2 * scale);
}

function addCypress(b, x, z, h = 7) {
  b.box('woodDark', x, GROUND_Y, z, 0.9, 2.2, 0.9);
  b.box('foliageLight', x, GROUND_Y + 1.9, z, 3.0, h, 3.0);
  b.box('foliage', x, GROUND_Y + 2.6, z, 2.2, h * 0.7, 2.2);
}

function addLanternPost(b, x, z) {
  b.box('stoneDark', x, GROUND_Y, z, 0.8, 0.25, 0.8);
  b.box('columnRed', x, GROUND_Y + 0.25, z, 0.42, 3.3, 0.42);
  b.box('woodDark', x, GROUND_Y + 3.35, z, 0.8, 0.22, 0.8);
  b.box('lantern', x, GROUND_Y + 2.7, z, 0.78, 0.85, 0.78);
  b.box('gold', x, GROUND_Y + 2.15, z, 0.4, 0.16, 0.4);
}

function addStoneLion(b, x, z, facing = 1) {
  b.box('stoneBase', x, GROUND_Y, z, 2.3, 0.55, 1.8);
  b.box('lion', x, GROUND_Y + 0.55, z, 1.6, 1.45, 1.25);
  b.box('lion', x, GROUND_Y + 1.65, z + facing * 0.52, 0.95, 0.95, 0.9);
  b.box('lion', x - 0.62, GROUND_Y + 0.55, z - 0.55, 0.4, 0.62, 0.55);
  b.box('lion', x + 0.62, GROUND_Y + 0.55, z - 0.55, 0.4, 0.62, 0.55);
  b.box('lion', x - 0.62, GROUND_Y + 0.55, z + 0.55, 0.4, 0.62, 0.55);
  b.box('lion', x + 0.62, GROUND_Y + 0.55, z + 0.55, 0.4, 0.62, 0.55);
  b.box('white', x - 0.35, GROUND_Y + 1.85, z + facing * 0.58, 0.28, 0.45, 0.28);
  b.box('white', x + 0.35, GROUND_Y + 1.85, z + facing * 0.58, 0.28, 0.45, 0.28);
}

export function buildLandscape(scene) {
  const b = new VoxelBuilder(scene);
  const rng = mulberry32(20240815);

  // 场地基础土层
  b.box('soil', 0, -0.6, -5.5, 152, 0.65, 126);

  // 草地方块铺底：体素网格纹理
  for (let gx = -62; gx <= 61; gx += 1) {
    for (let gz = -54; gz <= 43; gz += 1) {
      b.box('grass', gx, 0, gz, 0.985, 0.45, 0.985, pick(rng, GRASS_TONES));
    }
  }

  // 入口甬道：山门前广场 → 山门台阶
  paveRect(b, -4.6, -54, 4.6, -51.2);

  // 中轴主路：山门后檐 → 主殿月台（山门 → 庭院 → 主殿）
  paveRect(b, -4.6, -34, 4.6, -12.5);

  // 前庭院落铺装（含配殿前通路）
  paveRect(b, -20.5, -24.5, 20.5, -10, 'stoneBase', PLAZA_TONES);
  // 中轴御路略亮
  paveRect(b, -1.5, -33.5, 1.5, -12.5, 'stoneLight', [0xd8d0bd, 0xcfc7b4]);

  // 东西配殿前的月台小径
  paveRect(b, 18.5, -19.5, 20.2, -10.5);
  paveRect(b, -20.2, -19.5, -18.5, -10.5);

  // 主殿后檐 → 钟鼓楼区域的横向小路
  paveRect(b, -8.5, 13.2, 8.5, 16.8);

  // 石灯笼：沿中轴主路对称排列
  for (const z of [-32, -27, -22, -17]) {
    addLanternPost(b, -5.9, z);
    addLanternPost(b, 5.9, z);
  }

  // 石狮：山门前与主殿月台前各一对
  addStoneLion(b, -5.7, -48.4, 1);
  addStoneLion(b, 5.7, -48.4, 1);
  addStoneLion(b, -7.3, -14.2, 1);
  addStoneLion(b, 7.3, -14.2, 1);

  // 对称绿化：庭院树与松柏
  addCypress(b, -11.5, -31.5, 7.2);
  addCypress(b, 11.5, -31.5, 7.2);
  addTree(b, -25.5, -29, 1.15);
  addTree(b, 25.5, -29, 1.15);
  addTree(b, -36, -17, 1.0);
  addTree(b, 36, -17, 1.0);
  addCypress(b, -22, 26.5, 6.4);
  addCypress(b, 22, 26.5, 6.4);
  addTree(b, -43, -6, 1.2);
  addTree(b, 43, -6, 1.2);
  addTree(b, -45, 23, 1.1);
  addTree(b, 45, 23, 1.1);
  addTree(b, -21, -46.5, 0.95);
  addTree(b, 21, -46.5, 0.95);
  addCypress(b, -33, -44, 6.0);
  addCypress(b, 33, -44, 6.0);
  addCypress(b, -12.5, -42.5, 6.6);
  addCypress(b, 12.5, -42.5, 6.6);

  // 入口前广场两侧低矮灌木
  for (const z of [-49.5, -47.5]) {
    for (const sx of [-1, 1]) {
      b.box('foliageLight', sx * 5.8, GROUND_Y, z, 1.8, 0.9, 1.2);
      b.box('foliage', sx * 6.8, GROUND_Y, z - 0.7, 1.4, 0.7, 1.0);
    }
  }

  b.build();
}
