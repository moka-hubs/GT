import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import revueltoUrl from './assets/revuelto-web.glb?url'; // Copia optimizada de lambo.glb.

const stage = document.querySelector('#auto-stage');
const details = document.querySelector('#stage-details');
const controls = document.querySelector('#auto-controls');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(any-hover: hover)');

function createContactShadow(size, scale) {
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = textureCanvas.height = 64;
  const context = textureCanvas.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 4, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  gradient.addColorStop(0.6, 'rgba(0, 0, 0, 0.5)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(size.x * scale * 1.65, size.z * scale * 1.4),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(textureCanvas),
      transparent: true,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.rotation.order = 'YXZ';
  shadow.position.y = -size.y * scale / 2 - 0.03;
  return shadow;
}

async function mountViewer(renderer) {
  const { scene: car } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(revueltoUrl);
  const bounds = new THREE.Box3().setFromObject(car);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const scale = 3.8 / Math.max(size.x, size.y, size.z);
  car.scale.multiplyScalar(scale);
  car.position.sub(center.multiplyScalar(scale));

  const scene = new THREE.Scene();
  const pivot = new THREE.Group();
  pivot.add(car);
  const shadow = createContactShadow(size, scale);
  scene.add(pivot, shadow);

  const room = new RoomEnvironment();
  const reflections = new THREE.PMREMGenerator(renderer);
  const environment = reflections.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.8;
  room.dispose();
  reflections.dispose();

  const keyLight = new THREE.DirectionalLight(0xffefe1, 2.2);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 50);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;

  const canvas = renderer.domElement;
  canvas.className = 'auto-viewer';
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Modelo 3D del Lamborghini Revuelto');
  canvas.setAttribute('aria-describedby', controls.id);

  const restYaw = -0.93;
  const restPitch = 0.04;
  pivot.rotation.set(restPitch, restYaw, 0);
  let dragYaw = restYaw;
  let yaw = restYaw;
  let pitch = restPitch;
  let pointerId = null;
  let lastX = 0;
  let frame = 0;
  let lastFrame = 0;
  let hasRendered = false;

  function render(time) {
    frame = 0;
    const elapsed = lastFrame ? (time - lastFrame) / 1000 : 1 / 60;
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-12 * elapsed);
    pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, yaw, follow);
    pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, pitch, follow);
    const moving = Math.abs(pivot.rotation.y - yaw) + Math.abs(pivot.rotation.x - pitch) > 0.001;
    if (!moving) {
      pivot.rotation.y = yaw;
      pivot.rotation.x = pitch;
    }
    shadow.rotation.y = pivot.rotation.y;
    renderer.render(scene, camera);
    if (!hasRendered) {
      hasRendered = true;
      stage.classList.add('is-model-ready');
      details.hidden = false;
    }
    lastFrame = moving ? time : 0;
    if (moving) requestRender();
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    camera.aspect = width / height;
    const distance = Math.max(6.15, 8.4 / camera.aspect);
    camera.position.set(0, distance * 0.21, distance);
    camera.lookAt(0, -0.04, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestRender();
  }

  function resetHover() {
    yaw = dragYaw;
    pitch = restPitch;
    requestRender();
  }

  function turn(amount) {
    dragYaw += amount;
    resetHover();
  }

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId === pointerId) {
      turn((event.clientX - lastX) * 0.016);
      lastX = event.clientX;
    } else if (event.pointerType === 'mouse' && !reducedMotion.matches) {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      yaw = dragYaw + ((event.clientX - left) / width - 0.5) * 0.65;
      pitch = restPitch + ((event.clientY - top) / height - 0.5) * 0.22;
      requestRender();
    }
  });
  canvas.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && pointerId === null) resetHover();
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    dragYaw = yaw;
    canvas.setPointerCapture(pointerId);
  });
  canvas.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    resetHover();
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? -0.15 : 0.15);
    } else if (event.key === 'Home') {
      event.preventDefault();
      dragYaw += THREE.MathUtils.euclideanModulo(restYaw - dragYaw + Math.PI, 2 * Math.PI) - Math.PI;
      resetHover();
    }
  });

  function updateHint() {
    if (!hover.matches) {
      controls.textContent = 'Arrastra para girar 360°';
    } else {
      controls.textContent = 'Arrastra o usa ← y → para girar 360°';
    }
  }

  reducedMotion.addEventListener('change', resetHover);
  hover.addEventListener('change', updateHint);
  updateHint();
  stage.append(canvas);
  new ResizeObserver(resize).observe(stage);
  resize();
}

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
try {
  await mountViewer(renderer);
} catch (error) {
  renderer.dispose();
  throw error;
}
