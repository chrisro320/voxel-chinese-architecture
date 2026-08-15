import * as THREE from 'three';
import { MATERIAL_DEFS } from './materials.js';

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scl = new THREE.Vector3();
const _mat = new THREE.Matrix4();

/**
 * 极简体素构建器：把“方块列表”按材质归组，
 * 最后为每个材质生成一个 InstancedMesh，draw call 数量很低。
 *
 * box(key, x, y, z, sx, sy, sz, color?, rotY?)
 *   x/y/z：方块底面中心（y 为底面高度，而不是中心高度）
 *   sx/sy/sz：三轴尺寸，默认 1
 *   color：可选单实例颜色覆盖，用于草皮、石板等轻微色差
 *   rotY：绕 Y 轴旋转，用于少量装饰件
 */
export class VoxelBuilder {
  constructor(parent) {
    this.parent = parent;
    this.groups = new Map();
    this.unitGeometry = null;
  }

  box(key, x, y, z, sx = 1, sy = 1, sz = 1, color = null, rotY = 0) {
    let group = this.groups.get(key);
    if (!group) {
      group = { items: [], def: MATERIAL_DEFS[key] || { color: 0xcccccc, roughness: 0.9 } };
      this.groups.set(key, group);
    }

    _quat.setFromAxisAngle(Y_AXIS, rotY);
    _mat.compose(
      _pos.set(x, y + sy * 0.5, z),
      _quat,
      _scl.set(Math.max(sx, 0.001), Math.max(sy, 0.001), Math.max(sz, 0.001)),
    );

    group.items.push({
      matrix: new THREE.Matrix4().copy(_mat),
      color: color === null ? null : new THREE.Color(color),
    });
  }

  build() {
    this.unitGeometry = new THREE.BoxGeometry(1, 1, 1);

    for (const [key, group] of this.groups) {
      const def = group.def;
      const usesInstanceColor = group.items.some((item) => item.color !== null);

      const material = new THREE.MeshStandardMaterial({
        color: usesInstanceColor ? 0xffffff : def.color,
        roughness: def.roughness ?? 0.9,
        metalness: def.metalness ?? 0.0,
        emissive: def.emissive ?? 0x000000,
        emissiveIntensity: def.emissiveIntensity ?? 1,
      });

      const mesh = new THREE.InstancedMesh(this.unitGeometry, material, group.items.length);
      group.items.forEach((item, index) => {
        mesh.setMatrixAt(index, item.matrix);
        if (usesInstanceColor) {
          mesh.setColorAt(index, item.color ?? new THREE.Color(def.color));
        }
      });

      mesh.instanceMatrix.needsUpdate = true;
      if (usesInstanceColor && mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `voxel-${key}`;
      this.parent.add(mesh);
    }

    return this.parent;
  }
}
