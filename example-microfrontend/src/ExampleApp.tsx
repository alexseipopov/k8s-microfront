import React from 'react';
import { Card, Typography, Space } from 'antd';
import UserManagement from './components/UserManagement';

const { Title, Paragraph } = Typography;

const ExampleApp: React.FC = () => {
  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Title level={3}>🎯 Пример Микрофронта</Title>
          <Paragraph>
            Это пример микрофронта, интегрированного в агрегатор. Микрофронт может работать как 
            standalone приложение или как часть большой системы.
          </Paragraph>
          <Paragraph type="secondary">
            Версия: 1.0.0 | Порт: 3001
          </Paragraph>
        </Space>
      </Card>
      
      <UserManagement />
    </div>
  );
};

export default ExampleApp;
