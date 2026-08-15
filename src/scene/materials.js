// 统一色板与材质定义。
// 体素场景刻意使用少量、明快的色块，既能体现中式红墙金瓦，
// 又能减少 draw call、保证大量 InstancedMesh 的绘制性能。

export const GROUND_Y = 0.45; // 地面方块顶面高度，所有建筑/铺装都从这一高度开始

export const MATERIAL_DEFS = {
  // 地表
  soil:      { color: 0x584535, roughness: 1.0 },
  grass:     { color: 0x6da653, roughness: 1.0 },
  stonePath: { color: 0xbcb39e, roughness: 0.95 },
  stoneBase: { color: 0xb7ae9a, roughness: 0.95 },
  stoneDark: { color: 0x938b79, roughness: 0.95 },
  stoneLight:{ color: 0xd2cbb8, roughness: 0.95 },

  // 木作与墙体
  wallRed:   { color: 0x9e3832, roughness: 0.9 },
  wallDeep:  { color: 0x7e2b27, roughness: 0.92 },
  columnRed: { color: 0xc4493e, roughness: 0.72 },
  woodDark:  { color: 0x553823, roughness: 0.88 },
  wood:      { color: 0x8a5a33, roughness: 0.85 },
  woodLight: { color: 0xad7443, roughness: 0.82 },
  window:    { color: 0x8cc9bb, roughness: 0.55, metalness: 0.08 },
  gold:      { color: 0xdfb84a, roughness: 0.45, metalness: 0.25 },

  // 屋顶
  roofGold:   { color: 0xcf9a2b, roughness: 0.58, metalness: 0.12 },
  roofGreen:  { color: 0x3e6f51, roughness: 0.62, metalness: 0.10 },
  roofGray:   { color: 0x566576, roughness: 0.66, metalness: 0.10 },
  trimDark:   { color: 0x412719, roughness: 0.85 },
  trimGold:   { color: 0xe9bd4b, roughness: 0.48, metalness: 0.20 },
  ridgeRed:   { color: 0xb84338, roughness: 0.62, metalness: 0.08 },

  // 陈设与绿化
  lantern:    { color: 0xd54a2d, roughness: 0.55, emissive: 0x6d1305, emissiveIntensity: 0.9 },
  foliage:    { color: 0x3f7d3a, roughness: 1.0 },
  foliageLight:{ color: 0x59984a, roughness: 1.0 },
  lion:       { color: 0x9d9788, roughness: 0.85 },
  white:      { color: 0xece5d5, roughness: 0.85 },
};
