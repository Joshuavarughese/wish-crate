/// <reference types="vite/client" />

declare module '@active-theme' {
  import type React from 'react';
  import type { CelebrationConfig } from './shared/types/celebration';
  const ActiveTheme: React.FC<{ config: CelebrationConfig }>;
  export default ActiveTheme;
}

declare module '@active-config' {
  import type { CelebrationConfig } from './shared/types/celebration';
  export const EVENT_CONFIG: CelebrationConfig;
}
