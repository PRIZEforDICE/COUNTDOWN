import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

interface CrystalDiceCanvasProps {
  reducedMotion?: boolean;
}

interface DieActor {
  group: THREE.Group;
  basePos: THREE.Vector3;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  bobAmp: number;
  bobSpeed: number;
  baseSpin: THREE.Vector3;
  burstSpin: THREE.Vector3;
  burstOffset: THREE.Vector3;
  scaleBase: number;
  isHero: boolean;
}

const _vec3B = new THREE.Vector3();

function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(240, 244, 255, 0.8)');
  grad.addColorStop(0.55, 'rgba(210, 220, 255, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function getPipLayout(value: number): Array<[number, number]> {
  const s = 0.245;
  switch (value) {
    case 1:
      return [[0, 0]];
    case 2:
      return [
        [-s, -s],
        [s, s],
      ];
    case 3:
      return [
        [-s, -s],
        [0, 0],
        [s, s],
      ];
    case 4:
      return [
        [-s, -s],
        [s, -s],
        [-s, s],
        [s, s],
      ];
    case 5:
      return [
        [-s, -s],
        [s, -s],
        [0, 0],
        [-s, s],
        [s, s],
      ];
    case 6:
    default:
      return [
        [-s, -s * 1.08],
        [s, -s * 1.08],
        [-s, 0],
        [s, 0],
        [-s, s * 1.08],
        [s, s * 1.08],
      ];
  }
}

export function CrystalDiceCanvas({
  reducedMotion = false,
}: CrystalDiceCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07070d, 0.032);

    let isMobileViewport = width < 640;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.1, isMobileViewport ? 14.4 : 11.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Studio environment reflection for optical glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Lighting rig: Crisp neutral studio + muted indigo/plum/crimson rim lights
    const hemiLight = new THREE.HemisphereLight(0xdce6ff, 0x161224, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(6, 8, 9);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x4b63b8, 16, 30, 1.6);
    rimBlue.position.set(-7.5, 4.5, -2.5);
    scene.add(rimBlue);

    const rimPurple = new THREE.PointLight(0x7c5ca8, 15, 30, 1.6);
    rimPurple.position.set(6.8, 3.2, -3.5);
    scene.add(rimPurple);

    const rimCrimson = new THREE.PointLight(0xa34862, 12, 26, 1.6);
    rimCrimson.position.set(2.5, -5.8, 2.2);
    scene.add(rimCrimson);

    // Shared geometries & colorless translucent materials
    const outerGeo = new RoundedBoxGeometry(1, 1, 1, isSoftwareGl ? 3 : 5, 0.16);
    const innerGeo = new RoundedBoxGeometry(0.76, 0.76, 0.76, 2, 0.11);
    const edgeGeo = new THREE.EdgesGeometry(
      new RoundedBoxGeometry(1.003, 1.003, 1.003, 2, 0.16),
      26
    );
    const pipGeo = new THREE.SphereGeometry(0.072, 12, 10);

    const outerGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.96,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 1.0,
      ior: 1.54,
      thickness: 1.35,
      attenuationColor: new THREE.Color(0xf8fafc),
      attenuationDistance: 9.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      envMapIntensity: 2.2,
      depthWrite: isSoftwareGl ? false : true,
    });

    const innerPrismMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.02,
      roughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.08 : 0.05,
      clearcoat: 1.0,
      envMapIntensity: 1.5,
      depthWrite: false,
    });

    const edgeLineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.11,
      depthWrite: false,
    });

    const pipMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: 0.72,
      emissive: new THREE.Color(0xe2e8f0),
      emissiveIntensity: 0.12,
      depthWrite: false,
    });

    const buildCrystalDie = (scale: number): THREE.Group => {
      const dieGroup = new THREE.Group();

      const innerMesh = new THREE.Mesh(innerGeo, innerPrismMat);
      innerMesh.renderOrder = 1;
      dieGroup.add(innerMesh);

      const outerMesh = new THREE.Mesh(outerGeo, outerGlassMat);
      outerMesh.renderOrder = 2;
      dieGroup.add(outerMesh);

      const edges = new THREE.LineSegments(edgeGeo, edgeLineMat);
      edges.renderOrder = 3;
      dieGroup.add(edges);

      // Add frosted carved pips on all 6 faces (opposite faces sum to 7)
      const faceConfigs: Array<{
        value: number;
        normal: [number, number, number];
        rot: [number, number, number];
      }> = [
        { value: 1, normal: [0, 0, 0.492], rot: [0, 0, 0] },
        { value: 6, normal: [0, 0, -0.492], rot: [0, Math.PI, 0] },
        { value: 2, normal: [0, 0.492, 0], rot: [-Math.PI / 2, 0, 0] },
        { value: 5, normal: [0, -0.492, 0], rot: [Math.PI / 2, 0, 0] },
        { value: 3, normal: [0.492, 0, 0], rot: [0, Math.PI / 2, 0] },
        { value: 4, normal: [-0.492, 0, 0], rot: [0, -Math.PI / 2, 0] },
      ];

      for (const face of faceConfigs) {
        const faceGroup = new THREE.Group();
        faceGroup.position.set(face.normal[0], face.normal[1], face.normal[2]);
        faceGroup.rotation.set(face.rot[0], face.rot[1], face.rot[2]);

        const coords = getPipLayout(face.value);
        for (const [px, py] of coords) {
          const pip = new THREE.Mesh(pipGeo, pipMat);
          pip.position.set(px, py, 0);
          pip.scale.set(1, 1, 0.36);
          pip.renderOrder = 4;
          faceGroup.add(pip);
        }
        dieGroup.add(faceGroup);
      }

      dieGroup.scale.setScalar(scale);
      return dieGroup;
    };

    // Populate Hero Dice Cluster + 23 Floating Field Dice
    const diceActors: DieActor[] = [];
    const rootCluster = new THREE.Group();
    scene.add(rootCluster);

    const heroSpecs: Array<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      spin: [number, number, number];
    }> = [
      {
        pos: [0.05, 0.18, 1.45],
        scale: 1.72,
        rot: [0.55, 0.72, 0.25],
        spin: [0.22, 0.34, 0.14],
      },
      {
        pos: [-1.42, 0.95, 0.25],
        scale: 1.08,
        rot: [1.1, 0.35, 0.8],
        spin: [-0.28, 0.24, 0.19],
      },
      {
        pos: [1.38, -0.78, 0.55],
        scale: 1.15,
        rot: [0.25, 1.35, -0.4],
        spin: [0.19, -0.31, 0.25],
      },
    ];

    heroSpecs.forEach((spec, idx) => {
      const group = buildCrystalDie(spec.scale);
      group.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      group.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      rootCluster.add(group);
      diceActors.push({
        group,
        basePos: new THREE.Vector3(...spec.pos),
        orbitRadius: 0.16 + idx * 0.04,
        orbitSpeed: 0.42 + idx * 0.09,
        orbitPhase: idx * 2.1,
        bobAmp: 0.18,
        bobSpeed: 0.75 + idx * 0.12,
        baseSpin: new THREE.Vector3(...spec.spin),
        burstSpin: new THREE.Vector3(0, 0, 0),
        burstOffset: new THREE.Vector3(0, 0, 0),
        scaleBase: spec.scale,
        isHero: true,
      });
    });

    // Deterministic seeded distribution for 23 orbital field dice
    const fieldCount = 23;
    for (let i = 0; i < fieldCount; i++) {
      const angle = (i / fieldCount) * Math.PI * 2 + (i % 3) * 0.27;
      const ringRadius = 2.6 + ((i * 7) % 11) * 0.46;
      const x = Math.cos(angle) * ringRadius * 1.42;
      const y = Math.sin(angle) * ringRadius * 0.76 + ((i % 5) - 2) * 0.35;
      const z = -1.2 - ((i * 3) % 9) * 0.88;
      const scale = 0.34 + ((i * 5) % 10) * 0.056;

      const group = buildCrystalDie(scale);
      group.position.set(x, y, z);
      group.rotation.set(i * 0.85, i * 1.15, i * 0.45);
      rootCluster.add(group);

      diceActors.push({
        group,
        basePos: new THREE.Vector3(x, y, z),
        orbitRadius: 0.25 + (i % 4) * 0.12,
        orbitSpeed: 0.22 + (i % 5) * 0.07,
        orbitPhase: i * 0.9,
        bobAmp: 0.22 + (i % 3) * 0.08,
        bobSpeed: 0.45 + (i % 4) * 0.14,
        baseSpin: new THREE.Vector3(
          ((i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.07)),
          ((i % 3 === 0 ? 1 : -1) * (0.18 + (i % 5) * 0.06)),
          ((i % 2 === 1 ? 1 : -1) * (0.1 + (i % 3) * 0.06))
        ),
        burstSpin: new THREE.Vector3(0, 0, 0),
        burstOffset: new THREE.Vector3(0, 0, 0),
        scaleBase: scale,
        isHero: false,
      });
    }

    // Cosmic Starfield matching dark atmospheric backdrop
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 34;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      starPositions[i * 3 + 2] = -3 - Math.random() * 18;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starSprite = createStarSpriteTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.11,
      map: starSprite,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xe2e8f0,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax state
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      isMobileViewport = w < 640;
      camera.aspect = w / h;
      camera.position.z = isMobileViewport ? 14.4 : 11.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with proper software WebGL pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      const motionFactor = reducedMotion ? 0.15 : 1.0;

      // Damped camera parallax
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.6, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.6, delta);

      camera.position.x = smoothPointerX * (isMobileViewport ? 0.45 : 0.75);
      camera.position.y = (isMobileViewport ? -0.55 : 0.1) + smoothPointerY * 0.45;
      camera.lookAt(0, isMobileViewport ? -0.75 : 0, 0);

      // Gentle starfield drift
      stars.rotation.y = elapsed * 0.012 * motionFactor;
      stars.rotation.x = Math.sin(elapsed * 0.05) * 0.03 * motionFactor;

      // Update each crystal die
      for (let i = 0; i < diceActors.length; i++) {
        const actor = diceActors[i];

        // Exponential decay on roll bursts
        actor.burstOffset.x = THREE.MathUtils.damp(actor.burstOffset.x, 0, 2.8, delta);
        actor.burstOffset.y = THREE.MathUtils.damp(actor.burstOffset.y, 0, 2.8, delta);
        actor.burstOffset.z = THREE.MathUtils.damp(actor.burstOffset.z, 0, 2.8, delta);

        actor.burstSpin.x = THREE.MathUtils.damp(actor.burstSpin.x, 0, 2.4, delta);
        actor.burstSpin.y = THREE.MathUtils.damp(actor.burstSpin.y, 0, 2.4, delta);
        actor.burstSpin.z = THREE.MathUtils.damp(actor.burstSpin.z, 0, 2.4, delta);

        const ox = Math.cos(elapsed * actor.orbitSpeed + actor.orbitPhase) * actor.orbitRadius * motionFactor;
        const oy = Math.sin(elapsed * actor.bobSpeed + actor.orbitPhase) * actor.bobAmp * motionFactor;
        const oz = Math.sin(elapsed * actor.orbitSpeed * 0.7 + actor.orbitPhase) * actor.orbitRadius * 0.6 * motionFactor;

        _vec3B.set(
          actor.basePos.x + ox + actor.burstOffset.x,
          actor.basePos.y + oy + actor.burstOffset.y,
          actor.basePos.z + oz + actor.burstOffset.z
        );
        actor.group.position.copy(_vec3B);

        actor.group.rotation.x += (actor.baseSpin.x * motionFactor + actor.burstSpin.x) * delta;
        actor.group.rotation.y += (actor.baseSpin.y * motionFactor + actor.burstSpin.y) * delta;
        actor.group.rotation.z += (actor.baseSpin.z * motionFactor + actor.burstSpin.z) * delta;
      }

      // Subtle light orbit for living glass refraction
      rimBlue.position.x = -7.5 + Math.sin(elapsed * 0.35) * 1.4;
      rimPurple.position.y = 3.2 + Math.cos(elapsed * 0.28) * 1.2;
      rimCrimson.position.x = 2.5 + Math.cos(elapsed * 0.31) * 1.5;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      outerGeo.dispose();
      innerGeo.dispose();
      edgeGeo.dispose();
      pipGeo.dispose();
      starGeo.dispose();
      starSprite.dispose();
      outerGlassMat.dispose();
      innerPrismMat.dispose();
      edgeLineMat.dispose();
      pipMat.dispose();
      starMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D translucent crystal dice field"
      className="pointer-events-none fixed inset-0 z-20 select-none"
    >
      {contextLost && (
        <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
          Restoring 3D Crystal Scene...
        </div>
      )}
    </div>
  );
}
