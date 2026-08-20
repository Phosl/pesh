import * as THREE from "three";

import type { HeroMotionMode } from "./hero-motion";

type AnimatedHeroMode = Exclude<HeroMotionMode, "still">;

interface TileDescriptor {
  baseDepth: number;
  phase: number;
  x: number;
  y: number;
}

interface SceneOptions {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  mode: AnimatedHeroMode;
  onFailure: () => void;
  onReady: () => void;
}

function deterministicUnit(column: number, row: number): number {
  const value = Math.sin((column + 1) * 12.9898 + (row + 1) * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createTileDescriptors(columns: number, rows: number): TileDescriptor[] {
  const stepX = 0.9;
  const stepY = 0.64;
  const offsetX = ((columns - 1) * stepX) / 2;
  const offsetY = ((rows - 1) * stepY) / 2;
  const tiles: TileDescriptor[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const seed = deterministicUnit(column, row);
      tiles.push({
        baseDepth: 0.12 + seed * 0.72,
        phase: seed * Math.PI * 2,
        x: column * stepX - offsetX,
        y: row * stepY - offsetY,
      });
    }
  }

  return tiles;
}

function createGridLines(columns: number, rows: number): THREE.BufferGeometry {
  const stepX = 0.9;
  const stepY = 0.64;
  const width = columns * stepX;
  const height = rows * stepY;
  const left = -width / 2;
  const bottom = -height / 2;
  const positions: number[] = [];

  for (let column = 0; column <= columns; column += 1) {
    const x = left + column * stepX;
    positions.push(x, bottom, -0.03, x, bottom + height, -0.03);
  }

  for (let row = 0; row <= rows; row += 1) {
    const y = bottom + row * stepY;
    positions.push(left, y, -0.03, left + width, y, -0.03);
  }

  return new THREE.BufferGeometry().setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
}

export function createHeroGridScene({
  canvas,
  host,
  mode,
  onFailure,
  onReady,
}: SceneOptions): () => void {
  const isFull = mode === "full";
  const columns = isFull ? 14 : 9;
  const rows = isFull ? 9 : 6;
  const tiles = createTileDescriptors(columns, rows);
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: isFull,
    canvas,
    failIfMajorPerformanceCaveat: true,
    powerPreference: isFull ? "high-performance" : "low-power",
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0, 0.2, 10.5);

  const group = new THREE.Group();
  group.rotation.set(-0.18, 0.11, -0.018);
  scene.add(group);

  const tileGeometry = new THREE.BoxGeometry(0.78, 0.52, 1);
  const tileMaterial = new THREE.MeshStandardMaterial({
    color: 0x34322f,
    flatShading: true,
    metalness: 0,
    roughness: 0.96,
  });
  const tileMesh = new THREE.InstancedMesh(tileGeometry, tileMaterial, tiles.length);
  tileMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(tileMesh);

  const coolPlaster = new THREE.Color(0x181817);
  const warmPlaster = new THREE.Color(0x5a554e);
  const instanceColor = new THREE.Color();

  for (let index = 0; index < tiles.length; index += 1) {
    const tile = tiles[index];
    if (tile) {
      instanceColor.copy(coolPlaster).lerp(warmPlaster, deterministicUnit(index, 2));
      tileMesh.setColorAt(index, instanceColor);
    }
  }
  if (tileMesh.instanceColor) {
    tileMesh.instanceColor.needsUpdate = true;
  }

  const lineGeometry = createGridLines(columns, rows);
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xf3f0e7,
    opacity: 0.14,
    transparent: true,
  });
  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
  group.add(lines);

  scene.add(new THREE.HemisphereLight(0xf3f0e7, 0x050505, 1.85));
  const keyLight = new THREE.DirectionalLight(0xfff7ea, 2.9);
  keyLight.position.set(-4, 5, 8);
  scene.add(keyLight);

  const matrix = new THREE.Object3D();
  const startedAt = performance.now();
  const targetFrameDuration = isFull ? 1000 / 60 : 1000 / 30;
  let animationFrame: number | null = null;
  let lastFrame = 0;
  let isVisible = true;
  let stopped = false;
  let resizeObserver: ResizeObserver | null = null;
  let intersectionObserver: IntersectionObserver | null = null;

  const renderFrame = (elapsed: number) => {
    const amplitude = isFull ? 0.085 : 0.035;

    for (let index = 0; index < tiles.length; index += 1) {
      const tile = tiles[index];
      if (!tile) {
        continue;
      }

      const lift = Math.sin(elapsed * 0.52 + tile.phase) * amplitude;
      matrix.position.set(tile.x, tile.y, tile.baseDepth / 2 + lift);
      matrix.scale.set(1, 1, tile.baseDepth);
      matrix.rotation.set(0, 0, 0);
      matrix.updateMatrix();
      tileMesh.setMatrixAt(index, matrix.matrix);
    }

    tileMesh.instanceMatrix.needsUpdate = true;
    group.rotation.y = 0.11 + Math.sin(elapsed * 0.16) * (isFull ? 0.035 : 0.012);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const aspect = width / height;
    const gridWidth = columns * 0.9;
    const visibleHeight =
      2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const visibleWidth = visibleHeight * aspect;
    const fittedScale = Math.min(1, visibleWidth / (gridWidth + 0.8));

    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    group.scale.setScalar(Math.max(0.58, fittedScale));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isFull ? 1.6 : 1));
    renderer.setSize(width, height, false);
    renderFrame((performance.now() - startedAt) / 1000);
  };

  const animate = (timestamp: number) => {
    animationFrame = null;
    if (stopped || !isVisible || document.hidden) {
      return;
    }

    if (timestamp - lastFrame >= targetFrameDuration) {
      lastFrame = timestamp;
      renderFrame((timestamp - startedAt) / 1000);
    }

    animationFrame = window.requestAnimationFrame(animate);
  };

  const startAnimation = () => {
    if (!stopped && isVisible && !document.hidden && animationFrame === null) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  };

  const stopAnimation = () => {
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  };

  const dispose = (releaseContext = true) => {
    if (stopped) {
      return;
    }

    stopped = true;
    stopAnimation();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    canvas.removeEventListener("webglcontextlost", handleContextLost);
    tileGeometry.dispose();
    tileMaterial.dispose();
    lineGeometry.dispose();
    lineMaterial.dispose();
    scene.clear();
    renderer.dispose();
    if (releaseContext) {
      renderer.forceContextLoss();
    }
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    dispose(false);
    onFailure();
  };

  canvas.addEventListener("webglcontextlost", handleContextLost, false);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  if (typeof globalThis.ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if (typeof globalThis.IntersectionObserver === "function") {
    intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? true;
      if (isVisible) {
        startAnimation();
      } else {
        stopAnimation();
      }
    });
    intersectionObserver.observe(host);
  }

  resize();
  startAnimation();
  onReady();

  return () => dispose();
}
