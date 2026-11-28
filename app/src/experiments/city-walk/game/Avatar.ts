import * as THREE from 'three';

const THIGH = 0.45;
const SHIN = 0.45;
const STAND_HIPS = 0.95;
const CROUCH_HIPS = 0.55;

const skin = new THREE.MeshStandardMaterial({ color: '#d9a982', roughness: 0.8 });
const shirt = new THREE.MeshStandardMaterial({ color: '#2f8f83', roughness: 0.8 });
const pants = new THREE.MeshStandardMaterial({ color: '#2c3440', roughness: 0.9 });
const shoes = new THREE.MeshStandardMaterial({ color: '#efeae0', roughness: 0.7 });
const hair = new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.9 });

function limb(width: number, length: number, depth: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, length, depth).translate(0, -length / 2, 0), material);
  mesh.castShadow = true;
  return mesh;
}

function joint(parent: THREE.Object3D, x: number, y: number, z = 0): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  parent.add(pivot);
  return pivot;
}

class Leg {
  readonly hip: THREE.Group;
  readonly knee: THREE.Group;

  constructor(parent: THREE.Object3D, side: number) {
    this.hip = joint(parent, side * 0.13, 0);
    this.hip.add(limb(0.19, THIGH, 0.22, pants));
    this.knee = joint(this.hip, 0, -THIGH);
    this.knee.add(limb(0.17, SHIN, 0.19, pants));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.3), shoes);
    foot.position.set(0, -SHIN - 0.01, 0.05);
    foot.castShadow = true;
    this.knee.add(foot);
  }

  pose(hip: number, knee: number) {
    this.hip.rotation.x = hip;
    this.knee.rotation.x = knee;
  }
}

class Arm {
  readonly shoulder: THREE.Group;
  readonly elbow: THREE.Group;

  constructor(parent: THREE.Object3D, side: number) {
    this.shoulder = joint(parent, side * 0.32, 0.56);
    this.shoulder.add(limb(0.14, 0.3, 0.15, shirt));
    this.elbow = joint(this.shoulder, 0, -0.3);
    this.elbow.add(limb(0.12, 0.26, 0.13, skin));
  }

  pose(swing: number, spread: number, bend: number) {
    this.shoulder.rotation.set(swing, 0, spread);
    this.elbow.rotation.x = bend;
  }
}

/** A blocky figure that faces +Z with its origin between the feet. */
export class Avatar {
  readonly root = new THREE.Group();
  private readonly hips = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly legs: [Leg, Leg];
  private readonly arms: [Arm, Arm];
  private phase = 0;
  private crouch = 0;
  private air = 0;
  private move = 0;
  private time = 0;

  constructor() {
    this.root.add(this.hips);
    this.hips.add(this.torso);

    const body = limb(0.52, 0.62, 0.28, shirt);
    body.position.y = 0.62;
    this.torso.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), skin);
    head.position.y = 0.82;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), hair);
    cap.position.y = 0.98;
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.06), hair);
    fringe.position.set(0, 0.9, -0.13);
    for (const part of [head, cap, fringe]) {
      part.castShadow = true;
      this.torso.add(part);
    }

    this.legs = [new Leg(this.hips, 1), new Leg(this.hips, -1)];
    this.arms = [new Arm(this.torso, 1), new Arm(this.torso, -1)];
  }

  /** speed is horizontal metres per second; crouching and airborne blend the pose. */
  update(dt: number, speed: number, crouching: boolean, airborne: boolean) {
    const approach = (current: number, target: number, rate: number) => current + (target - current) * Math.min(1, dt * rate);
    this.time += dt;
    this.crouch = approach(this.crouch, crouching ? 1 : 0, 12);
    this.air = approach(this.air, airborne ? 1 : 0, 10);
    this.move = approach(this.move, Math.min(1, speed / 4.5), 10);
    const sprint = Math.max(0, Math.min(1, (speed - 4.5) / 3.5));
    this.phase += dt * (speed * (crouching ? 3.2 : 2.1) + 0.0001);

    const stride = this.move * (0.55 + sprint * 0.35) * (1 - this.air);
    const bob = Math.abs(Math.sin(this.phase)) * 0.05 * this.move * (1 - this.air);
    const breathe = Math.sin(this.time * 2) * 0.008 * (1 - this.move);

    const crouchHip = 0.98 * this.crouch;
    this.hips.position.y = STAND_HIPS + (CROUCH_HIPS - STAND_HIPS) * this.crouch + bob + breathe;
    this.torso.rotation.x = 0.08 * this.move + 0.2 * sprint + 0.35 * this.crouch;

    this.legs.forEach((leg, index) => {
      const p = this.phase + index * Math.PI;
      const swing = -Math.sin(p) * stride;
      const knee = Math.max(0, Math.sin(p + 1.3)) * stride * 1.4;
      const hip = swing - crouchHip - this.air * (index === 0 ? 0.9 : 0.3);
      const bend = knee + crouchHip * 2 + this.air * (index === 0 ? 1.3 : 0.5);
      leg.pose(hip, bend);
    });

    this.arms.forEach((arm, index) => {
      const p = this.phase + index * Math.PI;
      const swing = Math.sin(p) * stride * 0.9 - this.crouch * 0.5 - this.air * 0.4;
      const side = index === 0 ? 1 : -1;
      arm.pose(swing, side * (0.08 + this.air * 0.5), -0.25 - this.move * 0.35 - sprint * 0.5);
    });
  }
}
