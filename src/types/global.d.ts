declare module '*.css';
declare module '*.less';

declare global {
  const __webpack_init_sharing__: (scope: string) => Promise<void>;
  const __webpack_share_scopes__: { default: any };
  
  interface Window {
    exampleMicrofrontend: {
      init: (config: any) => Promise<void>;
      get: (module: string) => () => any;
    };
  }
}