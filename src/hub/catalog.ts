import type React from 'react';
import type { CelebrationConfig } from '../shared/types/celebration';

export type EventCategoryId = 'kids-birthday' | 'christmas' | 'milestone';

export interface EventCategory {
  id: EventCategoryId;
  title: string;
  subtitle: string;
}

export interface ThemeMeta {
  id: string;
  name: string;
  summary: string;
  events: EventCategoryId[];
  accent: string;
  loader: () => Promise<{ default: React.FC<{ config: CelebrationConfig }> }>;
}

export const EVENT_CATEGORIES: EventCategory[] = [
  {
    id: 'kids-birthday',
    title: 'Kids Birthday',
    subtitle: 'Interactive 3D worlds, games, letters, and photo spotlights.',
  },
  {
    id: 'christmas',
    title: 'Christmas',
    subtitle: 'Festive Santa sleigh arrivals, tree lights, and holiday wishes.',
  },
  {
    id: 'milestone',
    title: 'Milestone & Blessing',
    subtitle: 'Scripture blessings, letters, and family messages.',
  },
];

export const THEME_CATALOG: ThemeMeta[] = [
  {
    id: 'christmas-kids',
    name: 'North Pole 3D Wonderland',
    summary:
      'Animated 3D Santa sleigh & reindeer, interactive tree lights, 3D photo frame, two pop-out wax-sealed letters, gift boxes, Bible blessing, and Ornament Match game.',
    events: ['kids-birthday', 'christmas', 'milestone'],
    accent: 'linear-gradient(135deg, #db2777, #f59e0b)',
    loader: () => import('../themes/christmas-kids/index'),
  },
];
