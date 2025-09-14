import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Button } from 'antd';
import { 
  UserOutlined, 
  ShoppingOutlined, 
  BarChartOutlined, 
  SettingOutlined,
  PlusOutlined,
  ApiOutlined
} from '@ant-design/icons';
import { useMicrofrontendRegistry } from '../hooks/useMicrofrontendRegistry';

const { Title, Paragraph } = Typography;

const Dashboard: React.FC = () => {
  const { microfrontends, loading } = useMicrofrontendRegistry();

  const stats = [
    {
      title: 'Активные Микрофронты',
      value: Object.keys(microfrontends).length,
      icon: <ApiOutlined style={{ color: '#1890ff' }} />,
    },
    {
      title: 'Пользователи Online',
      value: 1234,
      icon: <UserOutlined style={{ color: '#52c41a' }} />,
    },
    {
      title: 'Заказы сегодня',
      value: 89,
      icon: <ShoppingOutlined style={{ color: '#faad14' }} />,
    },
    {
      title: 'Конверсия',
      value: 92.5,
      suffix: '%',
      icon: <BarChartOutlined style={{ color: '#f5222d' }} />,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Дашборд Админки</Title>
        <Paragraph type="secondary">
          Добро пожаловать в агрегатор микрофронтов. Здесь вы можете управлять всеми модулями системы.
        </Paragraph>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                suffix={stat.suffix}
                prefix={stat.icon}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card 
            title="Подключенные Микрофронты" 
            loading={loading}
            extra={
              <Button type="primary" icon={<PlusOutlined />} size="small">
                Добавить
              </Button>
            }
          >
            {Object.keys(microfrontends).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                <ApiOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <div>Пока нет подключенных микрофронтов</div>
                <Paragraph type="secondary" style={{ margin: '8px 0' }}>
                  Создайте свой первый микрофронт и подключите его к агрегатору
                </Paragraph>
                <Button type="primary" icon={<PlusOutlined />}>
                  Подключить микрофронт
                </Button>
              </div>
            ) : (
              <Space direction="vertical" style={{ width: '100%' }}>
                {Object.values(microfrontends).map((mf) => (
                  <Card key={mf.name} size="small" style={{ backgroundColor: '#fafafa' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{mf.displayName}</strong>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          {mf.description} • v{mf.version}
                        </div>
                      </div>
                      <Button size="small" icon={<SettingOutlined />}>
                        Настройки
                      </Button>
                    </div>
                  </Card>
                ))}
              </Space>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Быстрые действия">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button type="primary" block icon={<PlusOutlined />}>
                Создать нового пользователя
              </Button>
              <Button block icon={<ShoppingOutlined />}>
                Добавить товар
              </Button>
              <Button block icon={<BarChartOutlined />}>
                Посмотреть аналитику
              </Button>
              <Button block icon={<SettingOutlined />}>
                Настройки системы
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
