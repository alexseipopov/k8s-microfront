import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import MicrofrontendLoader from './components/MicrofrontendLoader';

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ConfigProvider locale={ruRU}>
        <Routes>
          <Route path="/" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route 
            path="/users/*" 
            element={
              <MicrofrontendLoader 
                name="exampleMicrofrontend"
                url="http://localhost:3001"
                module="./ExampleApp"
              />
            } 
          />
          <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ConfigProvider>
    </ErrorBoundary>
  );
};

export default App;
