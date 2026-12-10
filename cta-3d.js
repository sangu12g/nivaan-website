import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('cta-3d-container');
const fallbackEl = document.getElementById('cta-3d-fallback');

if (container) {
  initCta3D(container, fallbackEl);
}

function initCta3D(mountEl, fallback) {
  const width = mountEl.clientWidth || 360;
  const height = mountEl.clientHeight || 280;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(3.2, 2.1, 4.2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable, keeping static fallback image:', err);
    return;
  }

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'cta-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D corrugated shipping box');

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI * 0.85;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.4;

  // Dark studio lighting tailored for the #161F30 CTA banner
  const hemiLight = new THREE.HemisphereLight(0xFFFDF8, 0x2B364A, 0.95);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xFFF2DE, 2.1);
  keyLight.position.set(4.5, 6.8, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  const shadowExtent = 3.5;
  keyLight.shadow.camera.left = -shadowExtent;
  keyLight.shadow.camera.right = shadowExtent;
  keyLight.shadow.camera.top = shadowExtent;
  keyLight.shadow.camera.bottom = -shadowExtent;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x88AEE0, 0.65);
  fillLight.position.set(-5.0, 3.2, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xFFD59A, 1.05);
  rimLight.position.set(-2.0, 4.5, -5.0);
  scene.add(rimLight);

  // Dark contact shadow plane
  const floorGeo = new THREE.PlaneGeometry(16, 16);
  const floorMat = new THREE.ShadowMaterial({
    opacity: 0.45,
    color: 0x05080F
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.96;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const loader = new GLTFLoader();
  loader.load(
    './models/corrugated-box.glb',
    (gltf) => {
      const model = gltf.scene;

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      model.position.x -= center.x;
      model.position.y -= center.y;
      model.position.z -= center.z;

      const updatedBox = new THREE.Box3().setFromObject(model);
      floorMesh.position.y = updatedBox.min.y - 0.02;

      const maxDim = Math.max(size.x, size.y, size.z);
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const dist = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.48;
      camera.position.set(dist * 0.65, dist * 0.44, dist * 0.85);
      controls.target.set(0, 0.06, 0);
      controls.update();

      scene.add(model);
      mountEl.appendChild(renderer.domElement);

      if (fallback) {
        fallback.classList.add('is-hidden');
      }

      animate();
    },
    undefined,
    (error) => {
      console.error('Failed to load corrugated-box.glb:', error);
    }
  );

  const resizeObserver = new ResizeObserver(() => {
    const w = mountEl.clientWidth;
    const h = mountEl.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(mountEl);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
}
