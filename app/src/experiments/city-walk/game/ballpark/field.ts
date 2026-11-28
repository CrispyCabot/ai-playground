import * as THREE from 'three';
import { CITY_HALF } from '../layout.js';

const FOOT = 0.3048;

/** Field space: origin at the back tip of home plate, +Z toward centre field, +X toward third base. */
export const HOME = new THREE.Vector3(0, 0, CITY_HALF + 24);
export const MOUND = 18.44;
export const BASE_PATH = 27.43;
export const FENCE_RADIUS = 250 * FOOT;
export const FENCE_HEIGHT = 8 * FOOT;
export const FENCE_SPREAD = THREE.MathUtils.degToRad(50);
export const FOUL_ANGLE = Math.PI / 4;
export const BACKSTOP_Z = -12;
export const BACKSTOP_HALF = 10;
export const BACKSTOP_HEIGHT = 6;
export const ENTRANCE: [number, number] = [10, 16];
export const BATTERS_BOX = { x0: 0.37, x1: 1.59, z0: -0.9, z1: 0.9 };
export const STANCE = new THREE.Vector3(0.98, 0, 0.05);
export const CONTACT_Z = 0.3;
export const BAT_RACK = new THREE.Vector3(5.5, 0, -6);
export const BOARD = new THREE.Vector3(19, 0, -7.5);
export const PITCHER = new THREE.Vector3(0, 0.25, MOUND);

export function toWorld(local: THREE.Vector3, into = new THREE.Vector3()): THREE.Vector3 {
  return into.copy(local).add(HOME);
}

export function toField(world: THREE.Vector3, into = new THREE.Vector3()): THREE.Vector3 {
  return into.copy(world).sub(HOME);
}

export function feet(metres: number): number {
  return Math.round(metres / FOOT);
}

/** The ends of the outfield fence, where the side fences meet it. */
export function fenceEnd(side: number): THREE.Vector2 {
  return new THREE.Vector2(side * Math.sin(FENCE_SPREAD) * FENCE_RADIUS, Math.cos(FENCE_SPREAD) * FENCE_RADIUS);
}
