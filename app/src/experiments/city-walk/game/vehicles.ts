import * as THREE from 'three';

export const CAR_LENGTH = 4.3;
export const CAR_WIDTH = 1.9;
export const CAR_COLORS = ['#c8423a', '#e1a93c', '#2f6db3', '#e9e6df', '#3a3d42', '#4f8a6a', '#7b4fa0'];

const bodyGeometry = new THREE.BoxGeometry(CAR_WIDTH, 0.75, CAR_LENGTH);
const cabinGeometry = new THREE.BoxGeometry(CAR_WIDTH - 0.2, 0.55, 2.3);
const wheelGeometry = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 14).rotateZ(Math.PI / 2);
const lightGeometry = new THREE.BoxGeometry(0.4, 0.14, 0.05);
const glassMaterial = new THREE.MeshStandardMaterial({ color: '#2a3946', roughness: 0.15, metalness: 0.4 });
const wheelMaterial = new THREE.MeshStandardMaterial({ color: '#1c1d1f', roughness: 0.9 });
const headlightMaterial = new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#fff1c2', emissiveIntensity: 0.4 });
const taillightMaterial = new THREE.MeshStandardMaterial({ color: '#a3201b', emissive: '#ff2a1a', emissiveIntensity: 0.3 });
const bodyMaterials = new Map<string, THREE.MeshStandardMaterial>();

export const carLightMaterials = [headlightMaterial, taillightMaterial];

function bodyMaterial(color: string): THREE.MeshStandardMaterial {
  let material = bodyMaterials.get(color);
  if (!material) {
    material = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.3 });
    bodyMaterials.set(color, material);
  }
  return material;
}

/** Faces +Z, origin at the ground under the car's centre. */
export function createCar(color: string): THREE.Group {
  const car = new THREE.Group();
  const shadowed = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    car.add(mesh);
    return mesh;
  };

  shadowed(new THREE.Mesh(bodyGeometry, bodyMaterial(color))).position.y = 0.68;
  const cabin = shadowed(new THREE.Mesh(cabinGeometry, glassMaterial));
  cabin.position.set(0, 1.32, -0.2);

  for (const x of [-0.85, 0.85]) {
    for (const z of [-1.35, 1.35]) {
      shadowed(new THREE.Mesh(wheelGeometry, wheelMaterial)).position.set(x, 0.36, z);
    }
    const head = new THREE.Mesh(lightGeometry, headlightMaterial);
    head.position.set(x * 0.75, 0.78, CAR_LENGTH / 2 + 0.01);
    const tail = new THREE.Mesh(lightGeometry, taillightMaterial);
    tail.position.set(x * 0.75, 0.82, -CAR_LENGTH / 2 - 0.01);
    car.add(head, tail);
  }
  return car;
}

/** Body and cabin as two boxes, so the roof can be stood on. */
export function carColliders(position: THREE.Vector3, alongX: boolean): [THREE.Box3, THREE.Box3] {
  const halfLength = CAR_LENGTH / 2;
  const halfWidth = CAR_WIDTH / 2;
  const [hx, hz] = alongX ? [halfLength, halfWidth] : [halfWidth, halfLength];
  const body = new THREE.Box3(
    new THREE.Vector3(position.x - hx, 0, position.z - hz),
    new THREE.Vector3(position.x + hx, 1.05, position.z + hz),
  );
  const cabinHalf = alongX ? [1.15, halfWidth - 0.1] : [halfWidth - 0.1, 1.15];
  const cabin = new THREE.Box3(
    new THREE.Vector3(position.x - (cabinHalf[0] ?? 0), 1.05, position.z - (cabinHalf[1] ?? 0)),
    new THREE.Vector3(position.x + (cabinHalf[0] ?? 0), 1.6, position.z + (cabinHalf[1] ?? 0)),
  );
  return [body, cabin];
}
