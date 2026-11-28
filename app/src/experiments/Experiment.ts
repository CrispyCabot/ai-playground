import type { ComponentType, LazyExoticComponent } from 'react';

export interface Experiment {
  slug: string;
  name: string;
  summary: string;
  tags: string[];
  preview: string;
  component?: LazyExoticComponent<ComponentType>;
  /** Set once an experiment has moved out to a site of its own; its old route sends visitors there. */
  movedTo?: string;
}
