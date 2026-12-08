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

function createLicensePlates({ text, mounts }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 100;
  const context = canvas.getContext('2d');
  context.fillStyle = '#f4f4ee';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#191919';
  context.lineWidth = 4;
  context.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  context.fillStyle = '#191919';
  context.font = 'bold 65px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.78 });

  return mounts.map(({ center, width, height, rotationY }) => {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    plate.position.set(...center);
    plate.rotation.y = rotationY;
    return plate;
  });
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
  const cameraPitchAxis = new THREE.Vector3(1, 0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.transmissionResolutionScale = 0.5;

  const canvas = renderer.domElement;
  canvas.className = 'auto-viewer';
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-describedby', 'auto-controls');

  const restYaw = -0.93;
  const restPitch = 0.04;
  pivot.rotation.y = restYaw;
  let dragYaw = restYaw;
  let yaw = restYaw;
  let pitch = restPitch;
  let viewPitch = restPitch;
  let distance = 6.15;
  let pointerId = null;
  let lastX = 0;
  let frame = 0;
  let lastFrame = 0;
  let autoRotate = false;
  let modelReady = false;
  let stageVisible = !('IntersectionObserver' in window);
  let mouseOver = false;
  let resumeTimer = 0;

  function render(time) {
    frame = 0;
    const elapsed = lastFrame ? (time - lastFrame) / 1000 : 1 / 60;
    const spinning = autoRotate && modelReady && stageVisible && !document.hidden &&
      !mouseOver && pointerId === null && !resumeTimer;
    if (spinning) {
      const step = 0.24 * Math.min(elapsed, 0.05);
      dragYaw += step;
      yaw += step;
      pivot.rotation.y += step;
    }
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-12 * elapsed);
    pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, yaw, follow);
    viewPitch = THREE.MathUtils.lerp(viewPitch, pitch, follow);
    const moving = Math.abs(pivot.rotation.y - yaw) + Math.abs(viewPitch - pitch) > 0.001;
    if (!moving) {
      pivot.rotation.y = yaw;
      viewPitch = pitch;
    }
    // La vista cambia de altura sin inclinar el auto a través de su sombra.
    camera.position.set(0, distance * 0.21, distance).applyAxisAngle(cameraPitchAxis, -viewPitch);
    camera.lookAt(0, -0.04, 0);
    if (shadow) shadow.rotation.y = pivot.rotation.y;
    renderer.render(scene, camera);
    lastFrame = moving || spinning ? time : 0;
    if (moving || spinning) requestRender();
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    camera.aspect = width / height;
    distance = Math.max(6.15, 8.4 / camera.aspect);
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

  function delayAutoRotate() {
    clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      resumeTimer = 0;
      requestRender();
    }, 1500);
  }

  function setAutoRotate(enabled) {
    autoRotate = enabled;
    requestRender();
  }

  canvas.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') mouseOver = true;
  });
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
    if (event.pointerType !== 'mouse') return;
    mouseOver = false;
    if (pointerId === null) resetHover();
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    dragYaw = yaw;
    canvas.setPointerCapture(pointerId);
  });
  function finishDrag(event) {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    if (event.pointerType === 'mouse') {
      mouseOver = document.elementFromPoint(event.clientX, event.clientY) === canvas;
    }
    delayAutoRotate();
    resetHover();
  }
  canvas.addEventListener('pointerup', finishDrag);
  canvas.addEventListener('pointercancel', finishDrag);
  canvas.addEventListener('lostpointercapture', finishDrag);
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      delayAutoRotate();
      turn(event.key === 'ArrowLeft' ? -0.15 : 0.15);
    } else if (event.key === 'Home') {
      event.preventDefault();
      delayAutoRotate();
      dragYaw += THREE.MathUtils.euclideanModulo(restYaw - dragYaw + Math.PI, 2 * Math.PI) - Math.PI;
      resetHover();
    }
  });

  function loadModel({ url, orientation = 0, licensePlate }) {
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
        const vehicle = new THREE.Group();
        vehicle.add(model);
        if (licensePlate) vehicle.add(...createLicensePlates(licensePlate));
        return { model: vehicle, shadow: createContactShadow(size, scale), prepared: false };
      }).catch((error) => {
        models.delete(url);
        throw error;
      });
      models.set(url, pending);
    }
    return models.get(url);
  }

  async function preload(car) {
    const next = await loadModel(car);
    if (disposed || !modelReady || next.prepared) return;

    // Subir sus texturas y geometría a la GPU sin reemplazar el auto visible.
    const target = new THREE.WebGLRenderTarget(128, 96);
    const previousTarget = renderer.getRenderTarget();
    renderer.compile(next.model, camera, scene);
    pivot.visible = false;
    scene.add(next.model);
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      next.prepared = true;
    } finally {
      renderer.setRenderTarget(previousTarget);
      scene.remove(next.model);
      pivot.visible = true;
      target.dispose();
    }
  }

  async function show(car) {
    const request = ++currentRequest;
    modelReady = false;
    const next = await loadModel(car);
    if (disposed || request !== currentRequest) return;

    if (shadow) scene.remove(shadow);
    shadow = next.shadow;
    scene.add(shadow);
    pivot.clear();
    pivot.add(next.model);
    dragYaw = yaw = restYaw;
    pitch = viewPitch = restPitch;
    pivot.rotation.y = restYaw;
    canvas.setAttribute('aria-label', `Modelo 3D: ${car.name}`);
    modelReady = true;
    lastFrame = 0;
    resize();
    cancelAnimationFrame(frame);
    render(performance.now());
    next.prepared = true;
  }

  reducedMotion.addEventListener('change', resetHover);
  stage.append(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  const visibilityObserver = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    requestRender();
  }) : null;
  visibilityObserver?.observe(stage);
  document.addEventListener('visibilitychange', requestRender);

  function dispose() {
    disposed = true;
    observer.disconnect();
    visibilityObserver?.disconnect();
    document.removeEventListener('visibilitychange', requestRender);
    reducedMotion.removeEventListener('change', resetHover);
    clearTimeout(resumeTimer);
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

  return { show, preload, setAutoRotate, dispose };
}
