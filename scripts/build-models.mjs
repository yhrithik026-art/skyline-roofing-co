/**
 * Builds the prebuilt GLB models used by the Roof Intelligence 3D studio.
 * Run with: node scripts/build-models.mjs
 *
 * The models are intentionally lightweight, UV-mapped roof massing models.
 * Materials are placeholders — the studio overrides them at runtime based on
 * the selected roofing material, colour and view mode.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// GLTFExporter expects FileReader for binary export; provide a tiny Node shim.
globalThis.FileReader = class NodeFileReader {
  result = null;
  onloadend = null;

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }

  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models');
const UV_SCALE = 2; // one texture tile covers 2 m x 2 m of roof surface

const materialColors = {
  Wall_Primary: '#e7e1d6',
  Wall_Accent: '#8a6b4f',
  Wall_Stone: '#9a958c',
  Glass: '#7f9eae',
  Trim_Dark: '#2c2d2f',
  Trim_Metal: '#9a9da1',
  Door: '#5a4636',
  HVAC_Metal: '#b9bcc0',
  Accent_Orange: '#ff7200',
  Roof_Surface: '#55595f',
};

const materials = new Map();
function materialFor(name) {
  if (!materials.has(name)) {
    materials.set(
      name,
      new THREE.MeshStandardMaterial({
        name,
        color: materialColors[name] ?? '#808080',
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
  }
  return materials.get(name);
}

function finalize(mesh, name, materialName) {
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.material = materialFor(materialName);
  return mesh;
}

function box(w, h, d, x, y, z, name, materialName, options = {}) {
  const geometry = options.roofUV
    ? boxGeometryWithMetricUV(w, h, d, UV_SCALE)
    : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  return finalize(mesh, name, materialName);
}

/** BoxGeometry whose UVs are expressed in metres / UV_SCALE so roof textures tile evenly. */
function boxGeometryWithMetricUV(w, h, d, scale) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const uv = geometry.attributes.uv;
  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z. Four vertices per face.
  const faceDims = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let face = 0; face < 6; face += 1) {
    const [du, dv] = faceDims[face];
    for (let i = 0; i < 4; i += 1) {
      const index = face * 4 + i;
      uv.setXY(index, (uv.getX(index) * du) / scale, (uv.getY(index) * dv) / scale);
    }
  }
  uv.needsUpdate = true;
  return geometry;
}

/** Extruded triangle for a gable end, built in the Z/Y plane and extruded along X. */
function gableWall(halfDepth, wallHeight, ridgeRise, thickness, xStart, name) {
  const shape = new THREE.Shape();
  shape.moveTo(-halfDepth, wallHeight);
  shape.lineTo(halfDepth, wallHeight);
  shape.lineTo(0, wallHeight + ridgeRise);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  // Shape x -> world z, shape y -> world y, extrusion -> world x.
  geometry.rotateY(Math.PI / 2);
  const mesh = new THREE.Mesh(geometry);
  mesh.position.x = xStart;
  return finalize(mesh, name, 'Wall_Primary');
}

/** A flat roof plane from four explicit world-space corners (counter-clockwise viewed from above). */
function roofQuad(points, name, uvCorners) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(points.flat());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const [a, b, c, d] = points;
  const edgeAB = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const edgeAD = new THREE.Vector3(...d).sub(new THREE.Vector3(...a));
  const uLen = edgeAB.length() / UV_SCALE;
  const vLen = edgeAD.length() / UV_SCALE;
  const uv = uvCorners ?? [0, 0, uLen, 0, uLen, vLen, 0, vLen];
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry);
  return finalize(mesh, name, 'Roof_Surface');
}

/** A triangle roof plane (hip ends). */
function roofTriangle(a, b, c, name) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3));
  const uLen = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).length() / UV_SCALE;
  const vLen = new THREE.Vector3(...c).sub(new THREE.Vector3(...a)).length() / UV_SCALE;
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, uLen, 0, uLen * 0.5, vLen]), 2));
  geometry.setIndex([0, 1, 2]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry);
  return finalize(mesh, name, 'Roof_Surface');
}

function cylinderBetween(start, end, radius, name, materialName, radialSegments = 10) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, radialSegments, 1);
  const mesh = new THREE.Mesh(geometry);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return finalize(mesh, name, materialName);
}

// ---------------------------------------------------------------------------
// Shared residential shell (11 m x 8 m footprint, 3.2 m wall height)
// ---------------------------------------------------------------------------
const HOUSE = {
  width: 11,
  depth: 8,
  wallHeight: 3.2,
  halfSpan: 4.3, // includes 0.3 m eave overhang
  roofLength: 12.4,
  slope: 0.68,
};
const HOUSE_RIDGE = HOUSE.wallHeight + (HOUSE.depth / 2) * HOUSE.slope; // 5.92 m
const HOUSE_EAVE = HOUSE_RIDGE - HOUSE.halfSpan * HOUSE.slope; // ~3.0 m
const HOUSE_SLOPE_LENGTH = Math.hypot(HOUSE.halfSpan, HOUSE.halfSpan * HOUSE.slope);
const HOUSE_PITCH_ANGLE = Math.atan(HOUSE.slope);

function addHouseShell(scene) {
  // Main volume + base plinth.
  scene.add(box(11, 3.2, 8, 0, 1.6, 0, 'Wall_Main', 'Wall_Primary'));
  scene.add(box(11.3, 0.32, 8.3, 0, 0.16, 0, 'Plinth', 'Wall_Stone'));

  // Timber-clad panel and entrance on the front elevation.
  scene.add(box(4.1, 3.2, 0.12, -3.35, 1.6, 4.04, 'Cladding_Timber', 'Wall_Accent'));
  scene.add(box(1.05, 2.25, 0.08, -4.25, 1.24, 4.12, 'Door_Entry', 'Door'));
  scene.add(box(0.05, 2.25, 0.1, -3.7, 1.24, 4.13, 'Door_Handle', 'Trim_Dark'));
  scene.add(box(2.6, 0.14, 1.3, -4.25, 2.55, 4.72, 'Canopy', 'Trim_Dark'));
  scene.add(box(0.09, 2.45, 0.09, -5.45, 1.22, 5.25, 'Canopy_Post_L', 'Trim_Dark'));
  scene.add(box(0.09, 2.45, 0.09, -3.05, 1.22, 5.25, 'Canopy_Post_R', 'Trim_Dark'));

  // Front glazing band with mullions.
  scene.add(box(5.6, 1.55, 0.08, 2.0, 1.95, 4.04, 'Glass_Front', 'Glass'));
  for (const x of [-0.8, 0.6, 2.0, 3.4, 4.8]) {
    scene.add(box(0.07, 1.62, 0.12, x, 1.95, 4.07, `Mullion_Front_${x}`, 'Trim_Dark'));
  }
  scene.add(box(5.75, 0.09, 0.14, 2.0, 2.76, 4.07, 'Frame_Front_Top', 'Trim_Dark'));
  scene.add(box(5.75, 0.09, 0.14, 2.0, 1.14, 4.07, 'Frame_Front_Bottom', 'Trim_Dark'));

  // Rear glazing band.
  scene.add(box(5.2, 1.5, 0.08, -1.2, 1.9, -4.04, 'Glass_Rear', 'Glass'));
  for (const x of [-3.8, -2.5, -1.2, 0.1, 1.4]) {
    scene.add(box(0.07, 1.57, 0.12, x, 1.9, -4.07, `Mullion_Rear_${x}`, 'Trim_Dark'));
  }

  // Gable-end slit windows.
  scene.add(box(0.08, 1.25, 0.8, 5.53, 4.55, 0, 'Glass_Gable_R', 'Glass'));
  scene.add(box(0.1, 1.35, 0.09, 5.55, 4.55, -0.45, 'GableMullion_R1', 'Trim_Dark'));
  scene.add(box(0.1, 1.35, 0.09, 5.55, 4.55, 0.45, 'GableMullion_R2', 'Trim_Dark'));
  scene.add(box(0.08, 1.25, 0.8, -5.53, 4.55, 0, 'Glass_Gable_L', 'Glass'));
  scene.add(box(0.1, 1.35, 0.09, -5.55, 4.55, -0.45, 'GableMullion_L1', 'Trim_Dark'));
  scene.add(box(0.1, 1.35, 0.09, -5.55, 4.55, 0.45, 'GableMullion_L2', 'Trim_Dark'));

  // Stone chimney on the rear roof slope.
  scene.add(box(0.9, 2.6, 0.9, 3.6, 5.6, -1.5, 'Chimney', 'Wall_Stone'));
  scene.add(box(1.06, 0.14, 1.06, 3.6, 6.97, -1.5, 'Chimney_Cap', 'Trim_Dark'));
}

function addHouseGableDetails(scene) {
  // Gable end walls.
  scene.add(
    gableWall(HOUSE.depth / 2, HOUSE.wallHeight, (HOUSE.depth / 2) * HOUSE.slope, 0.24, 5.5, 'GableEnd_R'),
  );
  scene.add(
    gableWall(HOUSE.depth / 2, HOUSE.wallHeight, (HOUSE.depth / 2) * HOUSE.slope, 0.24, -5.74, 'GableEnd_L'),
  );

  // Two thick sloped roof slabs with metric UVs.
  const thickness = 0.18;
  const midY = HOUSE_RIDGE - (HOUSE.halfSpan / 2) * HOUSE.slope;
  const cos = Math.cos(HOUSE_PITCH_ANGLE);
  const sin = Math.sin(HOUSE_PITCH_ANGLE);
  const halfSlope = HOUSE_SLOPE_LENGTH / 2;

  for (const sign of [1, -1]) {
    const geometry = boxGeometryWithMetricUV(HOUSE.roofLength, thickness, HOUSE_SLOPE_LENGTH, UV_SCALE);
    const slab = new THREE.Mesh(geometry);
    slab.name = sign > 0 ? 'Roof_Gable_Front' : 'Roof_Gable_Back';
    slab.position.set(
      0,
      midY - (thickness / 2) * cos,
      sign * (HOUSE.halfSpan / 2 - (thickness / 2) * sin),
    );
    slab.rotation.x = sign * HOUSE_PITCH_ANGLE;
    scene.add(finalize(slab, slab.name, 'Roof_Surface'));
  }

  // Ridge cap, eave fascias and gutters.
  scene.add(box(HOUSE.roofLength + 0.1, 0.12, 0.34, 0, HOUSE_RIDGE + 0.08, 0, 'Roof_Ridge', 'Roof_Surface'));
  for (const sign of [1, -1]) {
    scene.add(
      box(HOUSE.roofLength + 0.12, 0.2, 0.14, 0, HOUSE_EAVE - 0.06, sign * (HOUSE.halfSpan + 0.03), `Fascia_${sign > 0 ? 'Front' : 'Back'}`, 'Trim_Dark'),
    );
    scene.add(
      box(HOUSE.roofLength + 0.16, 0.11, 0.16, 0, HOUSE_EAVE - 0.22, sign * (HOUSE.halfSpan + 0.11), `Gutter_${sign > 0 ? 'Front' : 'Back'}`, 'Trim_Dark'),
    );
  }
  // Downpipes at the front corners.
  for (const x of [-6.1, 6.1]) {
    scene.add(box(0.09, 2.85, 0.09, x, 1.5, 4.34, `Downpipe_Front_${x}`, 'Trim_Dark'));
  }
}

function buildHouseGable() {
  const scene = new THREE.Scene();
  scene.name = 'Skyline_House_Gable';
  addHouseShell(scene);
  addHouseGableDetails(scene);
  return scene;
}

function buildHouseHip() {
  const scene = new THREE.Scene();
  scene.name = 'Skyline_House_Hip';
  addHouseShell(scene);

  const xEave = 6.2;
  const zEave = 4.3;
  const eaveY = HOUSE_EAVE;
  // Keep the hip-end slope equal to the front/back slope so every plane meets the walls.
  const ridgeHalf = xEave - zEave;
  const ridgeY = HOUSE_RIDGE;

  // Front and back trapezoids.
  scene.add(
    roofQuad(
      [
        [-xEave, eaveY, zEave],
        [xEave, eaveY, zEave],
        [ridgeHalf, ridgeY, 0],
        [-ridgeHalf, ridgeY, 0],
      ],
      'Roof_Hip_Front',
    ),
  );
  scene.add(
    roofQuad(
      [
        [xEave, eaveY, -zEave],
        [-xEave, eaveY, -zEave],
        [-ridgeHalf, ridgeY, 0],
        [ridgeHalf, ridgeY, 0],
      ],
      'Roof_Hip_Back',
    ),
  );
  // Hip ends.
  scene.add(
    roofTriangle(
      [-xEave, eaveY, -zEave],
      [-xEave, eaveY, zEave],
      [-ridgeHalf, ridgeY, 0],
      'Roof_Hip_Left',
    ),
  );
  scene.add(
    roofTriangle(
      [xEave, eaveY, zEave],
      [xEave, eaveY, -zEave],
      [ridgeHalf, ridgeY, 0],
      'Roof_Hip_Right',
    ),
  );

  // Ridge and hip caps (same roof material).
  scene.add(box(ridgeHalf * 2 + 0.3, 0.12, 0.32, 0, ridgeY + 0.05, 0, 'Roof_Ridge', 'Roof_Surface'));
  const hips = [
    [[-ridgeHalf, ridgeY + 0.05, 0], [-xEave, eaveY + 0.04, zEave]],
    [[ridgeHalf, ridgeY + 0.05, 0], [xEave, eaveY + 0.04, zEave]],
    [[-ridgeHalf, ridgeY + 0.05, 0], [-xEave, eaveY + 0.04, -zEave]],
    [[ridgeHalf, ridgeY + 0.05, 0], [xEave, eaveY + 0.04, -zEave]],
  ];
  hips.forEach(([a, b], index) => {
    scene.add(cylinderBetween(a, b, 0.09, `Roof_HipCap_${index + 1}`, 'Roof_Surface', 8));
  });

  // Eave fascias and gutters around the four sides.
  for (const sign of [1, -1]) {
    scene.add(box(xEave * 2 + 0.15, 0.2, 0.14, 0, eaveY - 0.1, sign * zEave, `Fascia_${sign > 0 ? 'Front' : 'Back'}`, 'Trim_Dark'));
    scene.add(box(xEave * 2 + 0.2, 0.11, 0.16, 0, eaveY - 0.26, sign * (zEave + 0.08), `Gutter_${sign > 0 ? 'Front' : 'Back'}`, 'Trim_Dark'));
    scene.add(box(0.14, 0.2, zEave * 2 + 0.15, sign * xEave, eaveY - 0.1, 0, `Fascia_${sign > 0 ? 'Right' : 'Left'}`, 'Trim_Dark'));
    scene.add(box(0.16, 0.11, zEave * 2 + 0.2, sign * (xEave + 0.08), eaveY - 0.26, 0, `Gutter_${sign > 0 ? 'Right' : 'Left'}`, 'Trim_Dark'));
  }
  for (const x of [-6.1, 6.1]) {
    scene.add(box(0.09, 2.85, 0.09, x, 1.5, 4.34, `Downpipe_Front_${x}`, 'Trim_Dark'));
  }

  return scene;
}

// ---------------------------------------------------------------------------
// Commercial low-rise building (16 m x 10 m footprint, flat/low-slope roof)
// ---------------------------------------------------------------------------
function buildCommercialFlat() {
  const scene = new THREE.Scene();
  scene.name = 'Skyline_Commercial_Flat';

  const W = 16;
  const D = 10;
  const H = 5.8;

  // Main concrete volume and dark metal-clad corner.
  scene.add(box(W, H, D, 0, H / 2, 0, 'Wall_Main', 'Wall_Primary'));
  scene.add(box(4.6, H, 0.14, -5.55, H / 2, D / 2 + 0.04, 'Cladding_Dark', 'Wall_Accent'));
  scene.add(box(0.14, H, 6.2, -W / 2 - 0.04, H / 2, 1.7, 'Cladding_Dark_Side', 'Wall_Accent'));
  scene.add(box(W + 0.3, 0.34, D + 0.3, 0, 0.17, 0, 'Plinth', 'Trim_Dark'));

  // Entrance canopy with an orange reveal line.
  scene.add(box(6.2, 0.28, 2.4, 1.2, 3.42, D / 2 + 1.15, 'Canopy', 'Wall_Accent'));
  scene.add(box(6.2, 0.06, 0.1, 1.2, 3.26, D / 2 + 2.36, 'Canopy_Reveal', 'Accent_Orange'));
  scene.add(box(0.18, 3.3, 0.18, -1.7, 1.65, D / 2 + 2.2, 'Canopy_Column_L', 'Trim_Dark'));
  scene.add(box(0.18, 3.3, 0.18, 4.1, 1.65, D / 2 + 2.2, 'Canopy_Column_R', 'Trim_Dark'));

  // Front curtain-wall glazing and mullions.
  scene.add(box(6.4, 3.9, 0.08, 1.2, 2.35, D / 2 + 0.05, 'Glass_Front', 'Glass'));
  for (const x of [-2.0, -0.6, 0.8, 2.2, 3.6, 4.4]) {
    scene.add(box(0.08, 4.0, 0.12, x, 2.35, D / 2 + 0.08, `Mullion_Front_${x}`, 'Trim_Dark'));
  }
  scene.add(box(6.55, 0.1, 0.14, 1.2, 4.35, D / 2 + 0.08, 'Frame_Front_Top', 'Trim_Dark'));
  scene.add(box(6.55, 0.1, 0.14, 1.2, 0.36, D / 2 + 0.08, 'Frame_Front_Bottom', 'Trim_Dark'));
  // Glass entrance doors.
  scene.add(box(1.1, 2.4, 0.1, 0.1, 1.2, D / 2 + 0.12, 'Door_Left', 'Glass'));
  scene.add(box(1.1, 2.4, 0.1, 1.2, 1.2, D / 2 + 0.12, 'Door_Right', 'Glass'));
  scene.add(box(0.08, 2.5, 0.14, 0.65, 1.25, D / 2 + 0.15, 'Door_Mullion', 'Trim_Dark'));

  // Side ribbon windows.
  scene.add(box(0.08, 2.3, 5.4, W / 2 + 0.05, 2.7, -1.1, 'Glass_Side', 'Glass'));
  for (const z of [-3.8, -2.45, -1.1, 0.25, 1.6]) {
    scene.add(box(0.12, 2.4, 0.08, W / 2 + 0.08, 2.7, z, `Mullion_Side_${z}`, 'Trim_Dark'));
  }

  // Roof deck tucked under the parapet.
  const roofY = H + 0.06;
  const roofTop = roofY + 0.06;
  scene.add(
    box(W - 0.7, 0.12, D - 0.7, 0, roofY, 0, 'Roof_Flat', 'Roof_Surface', { roofUV: true }),
  );
  // Parapet walls and coping.
  const parapetH = 0.78;
  const parapetY = H + parapetH / 2;
  const t = 0.38;
  scene.add(box(W, parapetH, t, 0, parapetY, D / 2 - t / 2, 'Parapet_Front', 'Wall_Primary'));
  scene.add(box(W, parapetH, t, 0, parapetY, -D / 2 + t / 2, 'Parapet_Back', 'Wall_Primary'));
  scene.add(box(t, parapetH, D - 2 * t, W / 2 - t / 2, parapetY, 0, 'Parapet_Right', 'Wall_Primary'));
  scene.add(box(t, parapetH, D - 2 * t, -W / 2 + t / 2, parapetY, 0, 'Parapet_Left', 'Wall_Primary'));
  const copingY = H + parapetH + 0.04;
  scene.add(box(W + 0.16, 0.09, 0.52, 0, copingY, D / 2 - t / 2, 'Coping_Front', 'Trim_Metal'));
  scene.add(box(W + 0.16, 0.09, 0.52, 0, copingY, -D / 2 + t / 2, 'Coping_Back', 'Trim_Metal'));
  scene.add(box(0.52, 0.09, D + 0.16, W / 2 - t / 2, copingY, 0, 'Coping_Right', 'Trim_Metal'));
  scene.add(box(0.52, 0.09, D + 0.16, -W / 2 + t / 2, copingY, 0, 'Coping_Left', 'Trim_Metal'));

  // Rooftop HVAC units.
  const hvac = [
    [-4.2, -1.6, 2.8, 1.05, 1.7],
    [-4.2, 1.2, 2.8, 1.05, 1.7],
    [3.2, -2.5, 2.1, 0.9, 1.4],
  ];
  hvac.forEach(([x, z, w, h, d], index) => {
    const y = roofTop + h / 2;
    scene.add(box(w, h, d, x, y, z, `HVAC_${index + 1}`, 'HVAC_Metal'));
    scene.add(box(w * 0.92, 0.07, d * 0.92, x, y + h / 2 + 0.03, z, `HVAC_Top_${index + 1}`, 'Trim_Metal'));
    const fan = finalize(
      new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18)),
      `HVAC_Fan_${index + 1}`,
      'Trim_Dark',
    );
    fan.position.set(x, y + h / 2 + 0.08, z);
    scene.add(fan);
    for (let g = 0; g < 4; g += 1) {
      scene.add(box(w * 0.86, 0.05, 0.06, x, y - h * 0.15 + g * 0.14, z + d / 2 + 0.035, `HVAC_Grille_${index + 1}_${g}`, 'Trim_Dark'));
    }
  });

  // Skylights.
  const skylights = [
    [3.6, 1.8],
    [3.6, 0.2],
    [3.6, -1.4],
  ];
  skylights.forEach(([x, z], index) => {
    scene.add(box(2.7, 0.16, 0.85, x, roofTop + 0.08, z, `Skylight_Frame_${index + 1}`, 'Trim_Dark'));
    scene.add(box(2.5, 0.18, 0.65, x, roofTop + 0.09, z, `Skylight_Glass_${index + 1}`, 'Glass'));
  });

  // Roof access hatch.
  scene.add(box(1.15, 0.46, 1.15, 5.9, roofTop + 0.23, 3.2, 'Hatch_Base', 'Trim_Dark'));
  scene.add(box(1.26, 0.08, 1.26, 5.9, roofTop + 0.5, 3.2, 'Hatch_Lid', 'Trim_Metal'));

  // Low roof-edge accent/expansion joint lines for visual scale.
  scene.add(box(0.08, 0.03, D - 1.6, 0.3, roofTop + 0.015, 0, 'Roof_Seam_A', 'Trim_Dark'));
  scene.add(box(W - 1.6, 0.03, 0.08, 0, roofTop + 0.015, 0.3, 'Roof_Seam_B', 'Trim_Dark'));

  return scene;
}

async function exportScene(scene, fileName) {
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
  const buffer = Buffer.from(result);
  const outPath = path.join(OUT_DIR, fileName);
  await writeFile(outPath, buffer);
  console.log(`${fileName}: ${(buffer.length / 1024).toFixed(1)} KB, ${scene.children.length} meshes`);
}

await mkdir(OUT_DIR, { recursive: true });
await exportScene(buildHouseGable(), 'house-gable.glb');
await exportScene(buildHouseHip(), 'house-hip.glb');
await exportScene(buildCommercialFlat(), 'commercial-flat.glb');
