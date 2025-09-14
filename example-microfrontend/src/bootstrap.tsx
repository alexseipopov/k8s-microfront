import React from 'react';
import { createRoot } from 'react-dom/client';
import 'antd/dist/reset.css';
import ExampleApp from './ExampleApp';

const mount = () => {
  // Standalone режим - микрофронт запущен отдельно
  const container = document.getElementById('root');
  if (container) {
    const root = createRoot(container);
    root.render(<ExampleApp />);
  }
};

mount();
