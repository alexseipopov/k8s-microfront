# 🚀 Быстрый запуск агрегатора микрофронтов

## 1. Установка и запуск агрегатора

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev
```

Агрегатор будет доступен по адресу: **http://localhost:3000**

## 2. Запуск примера микрофронта

```bash
# В новом терминале
cd example-microfrontend

# Установка зависимостей
npm install

# Запуск микрофронта
npm run dev
```

Пример микрофронта будет доступен по адресу: **http://localhost:3001**

## 3. Подключение примера к агрегатору

Отредактируйте файл `src/config/microfrontendRegistry.ts`:

```typescript
export const microfrontendRegistry: MicrofrontendRegistry = {
  exampleMicrofrontend: {
    name: 'exampleMicrofrontend',
    displayName: 'Пример модуля',
    url: 'http://localhost:3001',
    path: '/example',
    icon: 'UserOutlined',
    description: 'Пример микрофронта с управлением пользователями',
    version: '1.0.0',
  },
};
```

Добавьте в `webpack.config.js` агрегатора в секцию `remotes`:

```javascript
remotes: {
  exampleMicrofrontend: "exampleMicrofrontend@http://localhost:3001/remoteEntry.js",
},
```

Добавьте роут в `src/App.tsx`:

```tsx
import MicrofrontendLoader from './components/MicrofrontendLoader';

// В Routes:
<Route 
  path="/example/*" 
  element={
    <MicrofrontendLoader 
      name="exampleMicrofrontend"
      url="http://localhost:3001"
      module="./ExampleApp"
    />
  } 
/>
```

## 4. Перезапуск

Перезапустите агрегатор:

```bash
# Ctrl+C для остановки
npm run dev
```

Теперь в меню агрегатора появится пункт "Пример модуля"! 

## 🎯 Результат

- ✅ Агрегатор с навигацией и дашбордом
- ✅ Пример микрофронта с CRUD операциями  
- ✅ Динамическая загрузка модулей
- ✅ Обработка ошибок и fallback UI
- ✅ Единый дизайн через Ant Design

## 📚 Следующие шаги

1. Изучите [README.md](./README.md) для подробной документации
2. Создайте свой собственный микрофронт по образцу `example-microfrontend`
3. Настройте production сборку и деплой

**Удачной разработки! 🎉**
