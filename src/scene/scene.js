import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildLandscape } from './landscape.js';
import { buildBellTower, buildGate, buildMainHall, buildSideHall } from './buildings.js';

function createSky(scene, sunPosition) {
  const geometry = new THREE.SphereGeometry(240, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uHorizon: { value: new THREE.Color(0xe9c794) },
      uZenith: { value: new THREE.Color(0x4e7196) },
      uSunDir: { value: sunPosition.clone().normalize() },
      uSunColor: { value: new THREE.Color(0xffc98a) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uHorizon;
      uniform vec3 uZenith;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPosition;
      void main() {
        vec3 dir = normalize(vWorldPosition);
        float h = clamp(dir.y, -0.05, 1.0);
        vec3 sky = mix(uHorizon, uZenith, pow(h, 0.62));
        float sun = dot(dir, normalize(uSunDir));
        sky += uSunColor * (pow(max(sun, 0.0), 12.0) * 0.55 + pow(max(sun, 0.0), 80.0) * 0.35);
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const sky = new THREE.Mesh(geometry, material);
  sky.name = 'sky';
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
}

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd9c5a2, 82, 190);

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    320,
  );
  camera.position.set(45, 28, -51);

  // 晨昏暖阳：东南向低角度，拉出清晰的长阴影
  const sun = new THREE.DirectionalLight(0xffd0a0, 2.7);
  sun.position.set(46, 43, -52);
  sun.target.position.set(0, 5, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -78;
  sun.shadow.camera.right = 78;
  sun.shadow.camera.top = 82;
  sun.shadow.camera.bottom = -82;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 170;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  scene.add(sun.target);

  const hemisphere = new THREE.HemisphereLight(0x9ec0dd, 0x6d5c4a, 0.75);
  scene.add(hemisphere);

  const fill = new THREE.DirectionalLight(0x91a9c4, 0.4);
  fill.position.set(-38, 26, 40);
  scene.add(fill);

  createSky(scene, sun.position);

  // 中轴对称建筑群：山门 → 前庭 → 主殿，配殿分列两侧，钟鼓楼居后
  buildLandscape(scene);
  buildGate(scene, 0, -42);
  buildMainHall(scene, 0, 0);
  buildSideHall(scene, 26, -15, Math.PI / 2);   // 东配殿，面向庭院（西向）
  buildSideHall(scene, -26, -15, -Math.PI / 2); // 西配殿，面向庭院（东向）
  buildBellTower(scene, 30, 18, '东钟楼');
  buildBellTower(scene, -30, 18, '西鼓楼');

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 5, -5);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 16;
  controls.maxDistance = 110;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;
  controls.update();

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
  }

  window.addEventListener('resize', resize);

  return {
    renderer,
    scene,
    camera,
    controls,
    dispose() {
      window.removeEventListener('resize', resize);
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
    },
  };
}
