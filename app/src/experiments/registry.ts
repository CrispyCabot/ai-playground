import type { Experiment } from './Experiment.js';
import openWorldBaseballSimPreview from './open-world-baseball-sim/preview.svg';

export const experiments: Experiment[] = [
  {
    slug: 'city-walk',
    name: 'Open World Baseball Sim',
    summary:
      'Started here as City Walk and now has a site of its own: a 3D city to walk and drive around, with a ballpark where you buy batting practice and can buy the park.',
    tags: ['Three.js', '3D', 'Game'],
    preview: openWorldBaseballSimPreview,
    movedTo: 'https://open-world-baseball-sim.chrisbridewell.dev',
  },
];
