declare module "*" {
  const content: any;
  export default content;
}

export interface MicrofrontendConfig {
  name: string;
  displayName: string;
  url: string;
  path: string;
  icon?: string;
  description?: string;
  version?: string;
}

export interface MicrofrontendRegistry {
  [key: string]: MicrofrontendConfig;
}

// Типы для компонентов из микрофронтов
export interface MicrofrontendComponent {
  (): JSX.Element;
}

// Глобальные типы для Module Federation
declare global {
  interface Window {
    __webpack_share_scopes__: any;
    __webpack_init_sharing__: (scope: string) => Promise<void>;
  }
}
