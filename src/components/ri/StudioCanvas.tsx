import {
  Suspense,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  getColor,
  materials,
  type MaterialId,
  type PropertyType,
  type RoofShape,
  type ViewMode,
} from '../../data/roofIntelligence';
import { getRoofTexture } from './roofTextures';

interface StudioCanvasProps {
  propertyType: PropertyType;
  roofShape: RoofShape;
  materialId: MaterialId;
  colorId: string;
  viewMode: ViewMode;
  onReady: () => void;
}

export interface StudioHandle {
  rotate: (direction: -1 | 1) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

interface ModelConfig {
  key: 'residential-gable' | 'residential-hip' | 'commercial-flat';
  url: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  minDistance: number;
  maxDistance: number;
  shadowExtent: number;
  platformRadius: number;
}

function getModelConfig(propertyType: PropertyType, roofShape: RoofShape): ModelConfig {
  if (propertyType === 'commercial') {
    return {
      key: 'commercial-flat',
      url: '/models/commercial-flat.glb',
      label: 'Commercial low-slope building',
      position: [19, 13.5, 21],
      target: [0, 2.9, 0.4],
      fov: 30,
      minDistance: 12,
      maxDistance: 52,
      shadowExtent: 15,
      platformRadius: 15,
    };
  }
  if (roofShape === 'hip') {
    return {
      key: 'residential-hip',
      url: '/models/house-hip.glb',
      label: 'Residential hip-roof house',
      position: [13.5, 10.2, 15.5],
      target: [0, 2.8, 0],
      fov: 31,
      minDistance: 8.5,
      maxDistance: 36,
      shadowExtent: 11,
      platformRadius: 10.4,
    };
  }
  return {
    key: 'residential-gable',
    url: '/models/house-gable.glb',
    label: 'Residential gable-roof house',
    position: [13.5, 9.8, 15],
    target: [0, 2.8, 0],
    fov: 31,
    minDistance: 8.5,
    maxDistance: 36,
    shadowExtent: 11,
    platformRadius: 10.4,
  };
}

const BODY_MATERIAL_NAMES = [
  'Wall_Primary',
  'Wall_Accent',
  'Wall_Stone',
  'Glass',
  'Trim_Dark',
  'Trim_Metal',
  'Door',
  'HVAC_Metal',
  'Accent_Orange',
] as const;

const BODY_COLORS: Record<(typeof BODY_MATERIAL_NAMES)[number], string> = {
  Wall_Primary: '#e9e3d9',
  Wall_Accent: '#8d6345',
  Wall_Stone: '#a29c92',
  Glass: '#3d5c6d',
  Trim_Dark: '#292a2c',
  Trim_Metal: '#a8acb0',
  Door: '#5d4635',
  HVAC_Metal: '#bfc2c5',
  Accent_Orange: '#ff7200',
};

interface BodyMaterialSet {
  materials: Record<string, THREE.MeshStandardMaterial>;
  roof: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createBodyMaterials(
  materialId: MaterialId,
  colorId: string,
  viewMode: ViewMode,
): BodyMaterialSet {
  const profile = materials[materialId];
  const color = getColor(materialId, colorId);
  let roof: THREE.MeshStandardMaterial;

  if (viewMode === 'architectural') {
    roof = new THREE.MeshStandardMaterial({
      color: '#d2cbc0',
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    });
  } else {
    roof = new THREE.MeshStandardMaterial({
      map: getRoofTexture(materialId, color.hex),
      color: '#ffffff',
      roughness: profile.roughness,
      metalness: profile.metalness,
      side: THREE.DoubleSide,
      envMapIntensity: 0.9,
    });
  }

  const map: Record<string, THREE.MeshStandardMaterial> = {};
  const unique = new Set<THREE.MeshStandardMaterial>();

  if (viewMode === 'architectural') {
    const clayBody = new THREE.MeshStandardMaterial({
      color: '#e4ded4',
      roughness: 0.96,
      metalness: 0,
    });
    const clayRecess = new THREE.MeshStandardMaterial({
      color: '#bdb6aa',
      roughness: 0.96,
      metalness: 0,
    });
    const clayGlass = new THREE.MeshStandardMaterial({
      color: '#9d9992',
      roughness: 0.6,
      metalness: 0.05,
    });
    unique.add(clayBody);
    unique.add(clayRecess);
    unique.add(clayGlass);

    for (const name of BODY_MATERIAL_NAMES) {
      if (name === 'Glass') {
        map[name] = clayGlass;
      } else if (
        name === 'Trim_Dark' ||
        name === 'Trim_Metal' ||
        name === 'Door' ||
        name === 'HVAC_Metal' ||
        name === 'Accent_Orange'
      ) {
        map[name] = clayRecess;
      } else {
        map[name] = clayBody;
      }
    }
  } else {
    for (const name of BODY_MATERIAL_NAMES) {
      let material: THREE.MeshStandardMaterial;
      if (name === 'Glass') {
        material = new THREE.MeshStandardMaterial({
          color: BODY_COLORS[name],
          roughness: 0.1,
          metalness: 0.62,
          envMapIntensity: 1.25,
        });
      } else if (name === 'Accent_Orange') {
        material = new THREE.MeshStandardMaterial({
          color: BODY_COLORS[name],
          roughness: 0.55,
          metalness: 0.05,
          emissive: '#ff7200',
          emissiveIntensity: 0.22,
        });
      } else if (name === 'Trim_Dark' || name === 'Door') {
        material = new THREE.MeshStandardMaterial({
          color: BODY_COLORS[name],
          roughness: 0.62,
          metalness: 0.12,
        });
      } else if (name === 'Trim_Metal' || name === 'HVAC_Metal') {
        material = new THREE.MeshStandardMaterial({
          color: BODY_COLORS[name],
          roughness: 0.42,
          metalness: 0.5,
        });
      } else {
        material = new THREE.MeshStandardMaterial({
          color: BODY_COLORS[name],
          roughness: 0.88,
          metalness: 0.02,
        });
      }
      map[name] = material;
      unique.add(material);
    }
  }

  return {
    materials: map,
    roof,
    dispose: () => {
      roof.dispose();
      for (const material of unique) material.dispose();
    },
  };
}

function SceneEnvironment({ viewMode }: { viewMode: ViewMode }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = viewMode === 'architectural' ? 0.35 : 0.7;
    gl.toneMappingExposure = viewMode === 'architectural' ? 1.02 : 1.08;
    invalidate();

    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene, invalidate, viewMode]);

  return null;
}

interface ModelProps {
  url: string;
  materialId: MaterialId;
  colorId: string;
  viewMode: ViewMode;
  onReadyRef: MutableRefObject<() => void>;
}

function Model({ url, materialId, colorId, viewMode, onReadyRef }: ModelProps) {
  const gltf = useLoader(GLTFLoader, url);
  const invalidate = useThree((state) => state.invalidate);
  const model = useMemo(() => gltf.scene.clone(true), [gltf]);

  const sourceMaterialNames = useMemo(() => {
    const names = new WeakMap<THREE.Object3D, string>();
    model.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const material = (object as THREE.Mesh).material;
        const single = Array.isArray(material) ? material[0] : material;
        names.set(object, single?.name ?? '');
      }
    });
    return names;
  }, [model]);

  const bodySet = useMemo(
    () => createBodyMaterials(materialId, colorId, viewMode),
    [materialId, colorId, viewMode],
  );

  useEffect(() => () => bodySet.dispose(), [bodySet]);

  const edgeMaterials = useMemo(
    () => ({
      body: new THREE.LineBasicMaterial({ color: '#25272a', transparent: true, opacity: 0.38 }),
      roof: new THREE.LineBasicMaterial({ color: '#c24e00', transparent: true, opacity: 0.9 }),
    }),
    [],
  );

  useEffect(
    () => () => {
      edgeMaterials.body.dispose();
      edgeMaterials.roof.dispose();
    },
    [edgeMaterials],
  );

  useLayoutEffect(() => {
    const group = model;

    // Remove edge overlays from any previous pass.
    const oldEdges: THREE.Object3D[] = [];
    group.traverse((object) => {
      if (object.userData.isStudioEdge) oldEdges.push(object);
    });
    for (const edge of oldEdges) {
      edge.parent?.remove(edge);
      (edge as THREE.LineSegments).geometry.dispose();
    }

    const skipEdges = /(Mullion|Fan|Downpipe|Handle|Grille|Gutter|Seam|HipCap)/i;
    const fallbackMaterial = bodySet.materials.Wall_Primary;

    group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;

      const sourceName = sourceMaterialNames.get(mesh) ?? '';
      const isRoof = sourceName === 'Roof_Surface';
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      if (isRoof) {
        mesh.material = bodySet.roof;
      } else {
        mesh.material = bodySet.materials[sourceName] ?? fallbackMaterial ?? bodySet.roof;
      }

      if (viewMode === 'architectural' && !skipEdges.test(mesh.name)) {
        const edges = new THREE.EdgesGeometry(mesh.geometry, 28);
        const lines = new THREE.LineSegments(
          edges,
          isRoof ? edgeMaterials.roof : edgeMaterials.body,
        );
        lines.userData.isStudioEdge = true;
        lines.raycast = () => {};
        mesh.add(lines);
      }
    });

    onReadyRef.current();
    invalidate();
  }, [model, sourceMaterialNames, bodySet, viewMode, edgeMaterials, invalidate, onReadyRef]);

  return (
    <group>
      <primitive object={model} dispose={null} />
    </group>
  );
}

function Platform({ viewMode, radius }: { viewMode: ViewMode; radius: number }) {
  return (
    <group position={[0, -0.17, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.5, 0.34, 72]} />
        <meshStandardMaterial
          color={viewMode === 'architectural' ? '#2b2d31' : '#c7c0b4'}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0, 0.175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.42, radius - 0.36, 72]} />
        <meshBasicMaterial
          color={viewMode === 'architectural' ? '#5b5e63' : '#a59d90'}
          transparent
          opacity={0.65}
        />
      </mesh>
    </group>
  );
}

interface RigApi {
  rotate: (direction: -1 | 1) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

function CameraRig({
  config,
  apiRef,
}: {
  config: ModelConfig;
  apiRef: MutableRefObject<RigApi | null>;
}) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = false;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.7;
    controls.minDistance = config.minDistance;
    controls.maxDistance = config.maxDistance;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.035;
    controls.target.set(...config.target);
    controls.update();

    const handleChange = () => invalidate();
    controls.addEventListener('change', handleChange);

    const clampDistance = (distance: number) =>
      Math.max(config.minDistance, Math.min(config.maxDistance, distance));

    apiRef.current = {
      rotate: (direction) => {
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), direction * (Math.PI / 8));
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      zoom: (factor) => {
        const offset = camera.position.clone().sub(controls.target);
        offset.setLength(clampDistance(offset.length() * factor));
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      reset: () => {
        camera.position.set(...config.position);
        controls.target.set(...config.target);
        controls.update();
      },
    };

    invalidate();

    return () => {
      controls.removeEventListener('change', handleChange);
      controls.dispose();
      apiRef.current = null;
    };
  }, [camera, gl, invalidate, config, apiRef]);

  return null;
}

export const StudioCanvas = forwardRef<StudioHandle, StudioCanvasProps>(function StudioCanvas(
  { propertyType, roofShape, materialId, colorId, viewMode, onReady },
  ref,
) {
  const config = useMemo(() => getModelConfig(propertyType, roofShape), [propertyType, roofShape]);
  const rigApiRef = useRef<RigApi | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useImperativeHandle(
    ref,
    () => ({
      rotate: (direction) => rigApiRef.current?.rotate(direction),
      zoom: (factor) => rigApiRef.current?.zoom(factor),
      reset: () => rigApiRef.current?.reset(),
    }),
    [],
  );

  return (
    <Canvas
      key={config.key}
      shadows
      dpr={[1, 1.6]}
      frameloop="demand"
      camera={{ fov: config.fov, position: config.position, near: 0.1, far: 160 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[viewMode === 'architectural' ? '#1e2023' : '#1a1b1d']} />
      <SceneEnvironment viewMode={viewMode} />
      <ambientLight intensity={viewMode === 'architectural' ? 0.65 : 0.38} />
      <hemisphereLight
        args={[
          viewMode === 'architectural' ? '#f4f6fa' : '#e6f0ff',
          viewMode === 'architectural' ? '#44464b' : '#3b332a',
          viewMode === 'architectural' ? 0.75 : 0.45,
        ]}
      />
      <directionalLight
        position={[11, 18, 9]}
        intensity={viewMode === 'architectural' ? 1.75 : 2.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-config.shadowExtent}
        shadow-camera-right={config.shadowExtent}
        shadow-camera-top={config.shadowExtent}
        shadow-camera-bottom={-config.shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-12, 8, -10]} intensity={0.55} color="#ffd9bb" />
      <Platform viewMode={viewMode} radius={config.platformRadius} />
      <Suspense fallback={null}>
        <Model
          url={config.url}
          materialId={materialId}
          colorId={colorId}
          viewMode={viewMode}
          onReadyRef={onReadyRef}
        />
      </Suspense>
      <CameraRig config={config} apiRef={rigApiRef} />
    </Canvas>
  );
});
