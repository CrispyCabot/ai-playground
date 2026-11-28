import type { ComponentType, LazyExoticComponent } from 'react';

export interface Experiment {
  slug: string;
  name: string;
  summary: string;
  tags: string[];
  preview: string;
  component: LazyExoticComponent<ComponentType>;
}
