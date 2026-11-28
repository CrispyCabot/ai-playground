import * as THREE from 'three';

const MIN_DISTANCE = 2.2;
const MAX_DISTANCE = 14;
const MIN_PITCH = -0.45;
const MAX_PITCH = 1.25;

/** Third-person orbit that pulls in when a wall is between it and the player. */
export class CameraRig {
  yaw = 0;
  pitch = 0.28;
  private distance = 5.5;
  private actual = 5.5;
  private readonly focus = new THREE.Vector3();
  private readonly ray = new THREE.Ray();
  private readonly hit = new THREE.Vector3();

  constructor(readonly camera: THREE.PerspectiveCamera) {}

  look(dx: number, dy: number, sensitivity: number) {
    this.yaw -= dx * sensitivity;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * sensitivity, MIN_PITCH, MAX_PITCH);
  }

  zoom(steps: number) {
    this.distance = THREE.MathUtils.clamp(this.distance * Math.pow(1.12, steps), MIN_DISTANCE, MAX_DISTANCE);
  }

  /** Forward on the ground plane, for turning stick input into world movement. */
  forward(): THREE.Vector2 {
    return new THREE.Vector2(-Math.sin(this.yaw), -Math.cos(this.yaw));
  }

  update(dt: number, target: THREE.Vector3, height: number, obstacles: readonly THREE.Box3[]) {
    const lift = height * 0.85 + 0.25;
    this.focus.lerp(new THREE.Vector3(target.x, target.y + lift, target.z), this.focus.lengthSq() === 0 ? 1 : Math.min(1, dt * 14));

    const offset = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch),
    );
    this.ray.set(this.focus, offset);
    let reach = this.distance;
    for (const box of obstacles) {
      if (box.containsPoint(this.focus)) continue;
      if (this.ray.intersectBox(box, this.hit)) reach = Math.min(reach, this.focus.distanceTo(this.hit) - 0.3);
    }
    reach = Math.max(0.6, reach);
    this.actual = reach < this.actual ? reach : this.actual + (reach - this.actual) * Math.min(1, dt * 3);

    this.camera.position.copy(this.focus).addScaledVector(offset, this.actual);
    this.camera.position.y = Math.max(0.3, this.camera.position.y);
    this.camera.lookAt(this.focus);
  }
}
