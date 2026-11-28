import { lazy } from 'react';
import cityWalkPreview from '../assets/city-walk-preview.svg';
import type { Experiment } from './Experiment.js';

export const experiments: Experiment[] = [
  {
    slug: 'city-walk',
    name: 'City Walk',
    summary:
      'A small open-world city in third person. Walk, sprint, jump and crouch through streets, a park and traffic that stops for you.',
    tags: ['Three.js', '3D', 'Game'],
    preview: cityWalkPreview,
    component: lazy(() => import('./city-walk/CityWalk.js')),
  },
];
