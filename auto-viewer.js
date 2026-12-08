import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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

export function createAutoViewer(stage) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const models = new Map();
  const scene = new THREE.Scene();
  const pivot = new THREE.Group();
  scene.add(pivot);
  let shadow;
  let currentRequest = 0;
  let disposed = false;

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
  canvas.setAttribute('aria-describedby', 'auto-controls');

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
    if (shadow) shadow.rotation.y = pivot.rotation.y;
    renderer.render(scene, camera);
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

  function loadModel({ url, orientation = 0 }) {
    if (!models.has(url)) {
      const pending = loader.loadAsync(url).then(({ scene: car }) => {
        const model = new THREE.Group();
        car.rotation.y += orientation;
        model.add(car);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const scale = 3.8 / Math.max(size.x, size.y, size.z);
        model.scale.setScalar(scale);
        model.position.copy(bounds.getCenter(new THREE.Vector3()).multiplyScalar(-scale));
        return { model, shadow: createContactShadow(size, scale) };
      }).catch((error) => {
        models.delete(url);
        throw error;
      });
      models.set(url, pending);
    }
    return models.get(url);
  }

  async function show(car) {
    const request = ++currentRequest;
    const next = await loadModel(car);
    if (disposed || request !== currentRequest) return;

    if (shadow) scene.remove(shadow);
    shadow = next.shadow;
    scene.add(shadow);
    pivot.clear();
    pivot.add(next.model);
    dragYaw = yaw = restYaw;
    pitch = restPitch;
    pivot.rotation.set(restPitch, restYaw, 0);
    canvas.setAttribute('aria-label', `Modelo 3D: ${car.name}`);
    resize();
    cancelAnimationFrame(frame);
    render(performance.now());
  }

  reducedMotion.addEventListener('change', resetHover);
  stage.append(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);

  function dispose() {
    disposed = true;
    observer.disconnect();
    reducedMotion.removeEventListener('change', resetHover);
    cancelAnimationFrame(frame);
    for (const pending of models.values()) {
      pending.then(({ model, shadow: modelShadow }) => {
        const resources = new Set([modelShadow.geometry, modelShadow.material, modelShadow.material.map]);
        model.traverse((object) => {
          if (!object.isMesh) return;
          resources.add(object.geometry);
          for (const material of [].concat(object.material)) {
            resources.add(material);
            for (const value of Object.values(material)) {
              if (value?.isTexture) resources.add(value);
            }
          }
        });
        resources.forEach((resource) => resource.dispose());
      }).catch(() => {});
    }
    environment.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return { show, dispose };
}
