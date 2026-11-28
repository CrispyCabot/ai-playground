import * as THREE from 'three';
import { BLOCKS, LANE_OFFSET, roadCenter } from './layout.js';
import { createRandom, pick } from './random.js';
import { CAR_COLORS, CAR_LENGTH, carColliders, createCar } from './vehicles.js';

const CRUISE_SPEED = 9;
const STOP_DISTANCE = 8;

class MovingCar {
  readonly mesh: THREE.Group;
  readonly colliders: [THREE.Box3, THREE.Box3];
  readonly position = new THREE.Vector3();
  readonly direction = new THREE.Vector3();
  speed = CRUISE_SPEED;
  private target = 0;

  constructor(
    color: string,
    private readonly route: THREE.Vector3[],
    start: number,
  ) {
    this.mesh = createCar(color);
    this.target = start % route.length;
    const previous = route[(this.target + route.length - 1) % route.length];
    const next = route[this.target];
    if (!previous || !next) throw new Error('route needs points');
    this.position.lerpVectors(previous, next, 0.5);
    this.direction.subVectors(next, previous).normalize();
    this.mesh.rotation.y = Math.atan2(this.direction.x, this.direction.z);
    this.colliders = carColliders(this.position, Math.abs(this.direction.x) > 0.5);
  }

  /** True when a point sits in this car's lane just ahead of it. */
  ahead(point: THREE.Vector3, distance: number): boolean {
    const dx = point.x - this.position.x;
    const dz = point.z - this.position.z;
    const along = dx * this.direction.x + dz * this.direction.z;
    const across = Math.abs(dx * -this.direction.z + dz * this.direction.x);
    return along > 0 && along < distance && across < 1.8;
  }

  update(dt: number, mustStop: boolean) {
    const desired = mustStop ? 0 : CRUISE_SPEED;
    this.speed += Math.sign(desired - this.speed) * Math.min(Math.abs(desired - this.speed), (mustStop ? 22 : 6) * dt);

    let travel = this.speed * dt;
    while (travel > 0) {
      const next = this.route[this.target];
      if (!next) break;
      const remaining = this.position.distanceTo(next);
      if (remaining > travel) {
        this.position.addScaledVector(this.direction.subVectors(next, this.position).normalize(), travel);
        break;
      }
      this.position.copy(next);
      travel -= remaining;
      this.target = (this.target + 1) % this.route.length;
      const following = this.route[this.target];
      if (following) this.direction.subVectors(following, this.position).normalize();
    }

    const heading = Math.atan2(this.direction.x, this.direction.z);
    const turn = Math.atan2(Math.sin(heading - this.mesh.rotation.y), Math.cos(heading - this.mesh.rotation.y));
    this.mesh.rotation.y += turn * Math.min(1, dt * 6);
    this.mesh.position.copy(this.position);
    const [body, cabin] = carColliders(this.position, Math.abs(this.direction.x) > 0.5);
    this.colliders[0].copy(body);
    this.colliders[1].copy(cabin);
  }
}

/** A rectangular loop of road centre lines, offset into the right-hand lane for its direction. */
function loop(from: number, to: number, clockwise: boolean): THREE.Vector3[] {
  const a = roadCenter(from);
  const b = roadCenter(to);
  const corners = [
    new THREE.Vector3(a, 0, a),
    new THREE.Vector3(b, 0, a),
    new THREE.Vector3(b, 0, b),
    new THREE.Vector3(a, 0, b),
  ];
  if (!clockwise) corners.reverse();
  const right = (from: THREE.Vector3, to: THREE.Vector3) => {
    const d = new THREE.Vector3().subVectors(to, from).normalize();
    return new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(LANE_OFFSET);
  };
  return corners.map((corner, index) => {
    const previous = corners[(index + corners.length - 1) % corners.length] ?? corner;
    const next = corners[(index + 1) % corners.length] ?? corner;
    return corner.clone().add(right(previous, corner)).add(right(corner, next));
  });
}

export class Traffic {
  readonly group = new THREE.Group();
  private readonly cars: MovingCar[] = [];

  constructor() {
    const random = createRandom(77);
    const routes: [number, number, number][] = [
      [0, BLOCKS, 3],
      [1, BLOCKS - 1, 2],
      [2, 3, 1],
    ];
    for (const [from, to, count] of routes) {
      for (const clockwise of [true, false]) {
        const route = loop(from, to, clockwise);
        for (let n = 0; n < count; n++) {
          const car = new MovingCar(pick(random, CAR_COLORS), route, n + (clockwise ? 0 : 2));
          car.mesh.traverse((child) => {
            if (child instanceof THREE.Mesh) child.castShadow = true;
          });
          this.cars.push(car);
          this.group.add(car.mesh);
        }
      }
    }
  }

  get colliders(): THREE.Box3[] {
    return this.cars.flatMap((car) => car.colliders);
  }

  update(dt: number, player: THREE.Vector3) {
    for (const car of this.cars) {
      const blocked =
        car.ahead(player, STOP_DISTANCE) ||
        this.cars.some((other) => other !== car && car.ahead(other.position, CAR_LENGTH + 3.5));
      car.update(dt, blocked);
    }
  }
}
