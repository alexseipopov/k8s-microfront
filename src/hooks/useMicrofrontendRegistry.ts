import { useState, useEffect } from 'react';
import { MicrofrontendConfig, MicrofrontendRegistry } from '../../types/microfrontend';
import { microfrontendRegistry } from '../config/microfrontendRegistry';

export const useMicrofrontendRegistry = () => {
  const [microfrontends, setMicrofrontends] = useState<MicrofrontendRegistry>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMicrofrontends = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Можно сделать API запрос для получения списка микрофронтов
        // Пока используем статический конфиг
        setMicrofrontends(microfrontendRegistry);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки микрофронтов');
      } finally {
        setLoading(false);
      }
    };

    loadMicrofrontends();
  }, []);

  const registerMicrofrontend = (config: MicrofrontendConfig) => {
    setMicrofrontends(prev => ({
      ...prev,
      [config.name]: config
    }));
  };

  const unregisterMicrofrontend = (name: string) => {
    setMicrofrontends(prev => {
      const newRegistry = { ...prev };
      delete newRegistry[name];
      return newRegistry;
    });
  };

  return {
    microfrontends,
    loading,
    error,
    registerMicrofrontend,
    unregisterMicrofrontend,
  };
};
