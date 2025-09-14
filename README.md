# 🎯 Агрегатор Микрофронтов для Админки

Система агрегации микрофронтов на основе **React TypeScript** и **Webpack Module Federation**.

## 📋 Содержание

- [🚀 Быстрый старт](#-быстрый-старт)
- [🏗️ Архитектура](#️-архитектура) 
- [📦 Создание микрофронта](#-создание-микрофронта)
- [🔌 Подключение микрофронта](#-подключение-микрофронта)
- [⚡ API агрегатора](#-api-агрегатора)
- [🛠️ Разработка](#️-разработка)
- [📚 Примеры](#-примеры)

## 🚀 Быстрый старт

### Установка агрегатора

```bash
# Клонирование и установка зависимостей
git clone <repository-url>
cd admin-microfront-agregator
npm install

# Запуск в режиме разработки
npm run dev
```

### Запуск примера микрофронта

```bash
cd example-microfrontend
npm install
npm run dev
```

Агрегатор: `http://localhost:3000`  
Пример микрофронта: `http://localhost:3001`

## 🏗️ Архитектура

### Компоненты системы

- **Shell (Агрегатор)** - основное приложение, управляющее микрофронтами
- **Microfrontends** - независимые модули с собственной функциональностью
- **Module Federation** - технология для динамической загрузки модулей

### Принципы работы

1. **Независимость** - каждый микрофронт может разрабатываться и деплоиться независимо
2. **Общие зависимости** - React, Ant Design разделяются между модулями
3. **Динамическая загрузка** - микрофронты подключаются на лету
4. **Единый UI/UX** - общий дизайн-система через Ant Design

## 📦 Создание микрофронта

### 1. Структура проекта

```
my-microfrontend/
├── src/
│   ├── index.tsx          # Точка входа (standalone)
│   ├── App.tsx            # Основной компонент
│   └── components/        # Компоненты модуля
├── public/
│   └── index.html         # HTML темплейт
├── webpack.config.js      # Конфигурация Module Federation
├── package.json           # Зависимости
└── tsconfig.json          # TypeScript конфиг
```

### 2. package.json

```json
{
  "name": "my-microfrontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "webpack serve --mode development",
    "build": "webpack --mode production"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "antd": "^5.2.0"
  },
  "devDependencies": {
    "@module-federation/webpack": "^0.0.5",
    "webpack": "^5.75.0",
    "webpack-dev-server": "^4.7.4",
    "html-webpack-plugin": "^5.5.0",
    "ts-loader": "^9.4.2",
    "typescript": "^4.9.5"
  }
}
```

### 3. webpack.config.js

```javascript
const ModuleFederationPlugin = require("@module-federation/webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "development",
  entry: "./src/index.tsx",
  
  plugins: [
    new ModuleFederationPlugin({
      name: "myMicrofrontend",           // Уникальное имя
      filename: "remoteEntry.js",        // Обязательно
      exposes: {
        "./App": "./src/App",            // Экспорт основного компонента
        "./UserList": "./src/UserList",  // Экспорт отдельных компонентов
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
        antd: { singleton: true },
      },
    }),
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
  ],

  devServer: {
    port: 3001,                          // Уникальный порт
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  },
};
```

### 4. src/index.tsx (Standalone режим)

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import 'antd/dist/reset.css';
import App from './App';

// Запуск в standalone режиме
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
```

### 5. src/App.tsx (Основной компонент)

```tsx
import React from 'react';
import { Card, Typography } from 'antd';

const { Title } = Typography;

const App: React.FC = () => {
  return (
    <Card>
      <Title level={3}>Мой Микрофронт</Title>
      <p>Функциональность модуля...</p>
    </Card>
  );
};

export default App;
```

## 🔌 Подключение микрофронта

### 1. Регистрация в агрегаторе

Отредактируйте `src/config/microfrontendRegistry.ts`:

```typescript
export const microfrontendRegistry: MicrofrontendRegistry = {
  myMicrofrontend: {
    name: 'myMicrofrontend',
    displayName: 'Мой Модуль',
    url: 'http://localhost:3001',
    path: '/my-module',
    icon: 'UserOutlined',
    description: 'Описание модуля',
    version: '1.0.0',
  },
};
```

### 2. Добавление в webpack.config.js агрегатора

```javascript
new ModuleFederationPlugin({
  name: "shell",
  remotes: {
    myMicrofrontend: "myMicrofrontend@http://localhost:3001/remoteEntry.js",
  },
  // ... остальная конфигурация
}),
```

### 3. Создание роута

В `src/App.tsx` добавьте роут:

```tsx
import MicrofrontendLoader from './components/MicrofrontendLoader';

// В Routes:
<Route 
  path="/my-module/*" 
  element={
    <MicrofrontendLoader 
      name="myMicrofrontend"
      url="http://localhost:3001"
      module="./App"
    />
  } 
/>
```

## ⚡ API агрегатора

### Компонент MicrofrontendLoader

```tsx
<MicrofrontendLoader
  name="myMicrofrontend"      // Имя из webpack конфига
  url="http://localhost:3001"  // URL микрофронта
  module="./App"               // Экспортируемый модуль
  onError={(error) => {}}      // Обработка ошибок
/>
```

### Хук useMicrofrontendRegistry

```tsx
const { 
  microfrontends,           // Список микрофронтов
  loading,                  // Состояние загрузки
  error,                    // Ошибки
  registerMicrofrontend,    // Регистрация нового
  unregisterMicrofrontend,  // Удаление
} = useMicrofrontendRegistry();
```

## 🛠️ Разработка

### Команды

```bash
# Агрегатор
npm run dev        # Разработка
npm run build      # Сборка
npm run preview    # Предпросмотр

# Микрофронт
npm run dev        # Разработка
npm run build      # Сборка
```

### Отладка

1. **Standalone тестирование** - запустите микрофронт отдельно
2. **Network вкладка** - проверьте загрузку `remoteEntry.js`
3. **Console ошибки** - Module Federation выводит подробные ошибки
4. **CORS настройки** - убедитесь в правильных заголовках

### Рекомендации

✅ **Хорошие практики:**
- Используйте семантические версии
- Добавляйте описания и иконки
- Тестируйте в standalone режиме
- Используйте TypeScript
- Единый дизайн с Ant Design

❌ **Избегайте:**
- Дублирование зависимостей
- Жестких связей между модулями
- Изменения shared пакетов без уведомления
- Блокирующих операций при загрузке

## 📚 Примеры

### Пример 1: Модуль управления пользователями

```typescript
// webpack.config.js
exposes: {
  "./UserManagement": "./src/UserManagement",
}

// Регистрация
users: {
  name: 'users',
  displayName: 'Пользователи',
  url: 'http://localhost:3001',
  path: '/users',
  icon: 'UserOutlined',
}
```

### Пример 2: Модуль аналитики

```typescript
// webpack.config.js  
exposes: {
  "./Analytics": "./src/Analytics",
  "./Charts": "./src/Charts",
}

// Регистрация
analytics: {
  name: 'analytics',
  displayName: 'Аналитика',
  url: 'http://localhost:3002',
  path: '/analytics',
  icon: 'BarChartOutlined',
}
```

## 🔧 Troubleshooting

### Частые ошибки

**1. Module not found**
```bash
# Проверьте имя в webpack.config.js и URL
# Убедитесь что микрофронт запущен
```

**2. Shared dependencies conflict**
```bash
# Используйте одинаковые версии React/Antd
# Проверьте singleton: true
```

**3. CORS ошибки**
```bash
# Добавьте в devServer:
headers: {
  "Access-Control-Allow-Origin": "*",
}
```

---

## 📞 Поддержка

Для вопросов и предложений создавайте issues в репозитории.

**Удачной разработки! 🚀**
