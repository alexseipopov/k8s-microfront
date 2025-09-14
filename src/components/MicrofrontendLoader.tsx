import React, { Suspense, useState, useEffect } from 'react';
import { Spin, Alert, Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import ErrorBoundary from './ErrorBoundary';

interface MicrofrontendLoaderProps {
  name: string;
  url: string;
  module: string;
  onError?: (error: Error) => void;
}

interface RemoteModule {
  [key: string]: React.ComponentType<any>;
}

const MicrofrontendLoader: React.FC<MicrofrontendLoaderProps> = ({
  name,
  url,
  module,
  onError,
}) => {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMicrofrontend = async () => {
    try {
      setLoading(true);
      setError(null);

      // Проверяем, загружен ли уже скрипт
      const existingScript = document.querySelector(`script[src="${url}/remoteEntry.js"]`);
      if (!existingScript) {
        // Динамическое создание script тега для загрузки микрофронта
        const script = document.createElement('script');
        script.src = `${url}/remoteEntry.js`;
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = () => {
            reject(new Error(`Не удалось загрузить микрофронт: ${url}`));
          };
          document.head.appendChild(script);
        });
      }

      // @ts-ignore
      const container = window[name] as Container;
      if (!container) {
        throw new Error(`Контейнер ${name} не найден`);
      }

      // Инициализация контейнера
      if (container.init) {
        // @ts-ignore
        await container.init(__webpack_share_scopes__.default);
      }

      // Получение модуля
      const factory = await container.get(module);
      const Module: RemoteModule = factory();

      // Получение компонента по умолчанию или именованного экспорта
      const ComponentToLoad = Module.default || Module[module] || Module;

      if (!ComponentToLoad) {
        throw new Error(`Компонент ${module} не найден в микрофронте ${name}`);
      }

      setComponent(() => ComponentToLoad);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Неизвестная ошибка');
      setError(error.message);
      onError?.(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMicrofrontend();
  }, [name, url, module]);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '200px' 
      }}>
        <Spin size="large" tip={`Загрузка ${name}...`} />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Ошибка загрузки микрофронта"
        description={error}
        type="error"
        action={
          <Button
            size="small"
            icon={<ReloadOutlined />}
            onClick={loadMicrofrontend}
          >
            Повторить
          </Button>
        }
        showIcon
        style={{ margin: '20px 0' }}
      />
    );
  }

  if (!Component) {
    return (
      <Alert
        message="Компонент не загружен"
        description="Микрофронт загружен, но компонент не найден"
        type="warning"
        showIcon
        style={{ margin: '20px 0' }}
      />
    );
  }

  return (
    <ErrorBoundary
      onError={(error) => {
        console.error(`Ошибка в микрофронте ${name}:`, error);
        onError?.(error);
      }}
    >
      <Suspense
        fallback={
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '200px' 
          }}>
            <Spin tip="Инициализация компонента..." />
          </div>
        }
      >
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
};

export default MicrofrontendLoader;