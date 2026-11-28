export const BLOCKS = 5;
export const BLOCK_SIZE = 40;
export const ROAD_WIDTH = 14;
export const CURB_HEIGHT = 0.2;
export const CITY_HALF = (BLOCKS * BLOCK_SIZE + (BLOCKS + 1) * ROAD_WIDTH) / 2;
export const LANE_OFFSET = 2.25;
export const PARKING_OFFSET = 5.6;
export const PARK_BLOCK = { i: 2, j: 2 };
export const PLAZA_BLOCK = { i: 3, j: 2 };

export function roadCenter(k: number): number {
  return -CITY_HALF + ROAD_WIDTH / 2 + k * (BLOCK_SIZE + ROAD_WIDTH);
}

export function blockCenter(i: number): number {
  return -CITY_HALF + ROAD_WIDTH + BLOCK_SIZE / 2 + i * (BLOCK_SIZE + ROAD_WIDTH);
}
export const SOUTH_GATE: [number, number] = [-6, 6];
