import * as THREE from 'three';
import './style.css';
import { createScene } from './scene/scene.js';

const canvas = document.querySelector('#scene');
const fpsEl = document.querySelector('#fps');

const app = createScene(canvas);
// 仅用于调试/验收时读取 renderer.info，不影响场景显示
window.__VOXEL_APP = app;
const clock = new THREE.Clock();

let frames = 0;
let fpsTime = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);
  app.controls.update();

  // FPS 计数：每秒刷新一次，便于确认性能
  frames += 1;
  fpsTime += delta;
  if (fpsTime >= 1) {
    fpsEl.textContent = `${Math.round(frames / fpsTime)} fps`;
    frames = 0;
    fpsTime = 0;
  }

  app.renderer.render(app.scene, app.camera);
}

animate();
