import { MicrofrontendRegistry } from '../../types/microfrontend';

// Статический реестр микрофронтов
// В production микрофронты доступны через внутренние Service DNS имена
export const microfrontendRegistry: MicrofrontendRegistry = {
  exampleMicrofrontend: {
    name: 'exampleMicrofrontend',
    displayName: 'Управление пользователями',
    // В Kubernetes используем внутренний Service DNS
    url: process.env.NODE_ENV === 'production' 
      ? 'http://users-prod.microfrontends-prod.svc.cluster.local'
      : process.env.NODE_ENV === 'staging'
      ? 'http://users-stage.microfrontends-stage.svc.cluster.local'  
      : 'http://localhost:3001', // для локальной разработки
    path: '/users',
    icon: 'UserOutlined',
    description: 'Модуль управления пользователями системы',
    version: '1.0.0',
  },
};

// Функция для динамического добавления микрофронтов
export const addMicrofrontendToRegistry = (name: string, config: any) => {
  microfrontendRegistry[name] = config;
};

// Функция для получения конфигурации микрофронта
export const getMicrofrontendConfig = (name: string) => {
  return microfrontendRegistry[name];
};

// Функция для проверки доступности микрофронта
export const checkMicrofrontendAvailability = async (url: string): Promise<boolean> => {
  try {
    const response = await fetch(`${url}/remoteEntry.js`, { 
      method: 'HEAD',
      mode: 'no-cors' 
    });
    return true;
  } catch (error) {
    console.warn(`Микрофронт недоступен: ${url}`, error);
    return false;
  }
};
