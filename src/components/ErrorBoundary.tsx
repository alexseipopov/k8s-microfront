import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Result, Button, Typography, Card } from 'antd';
import { BugOutlined, ReloadOutlined } from '@ant-design/icons';

const { Paragraph } = Typography;

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Вызываем callback если он предоставлен
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Отправка ошибки в систему мониторинга (например, Sentry)
    // this.sendErrorToService(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Используем кастомный fallback если предоставлен
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Стандартная обработка ошибок
      return (
        <Card style={{ margin: '20px 0' }}>
          <Result
            status="error"
            title="Ошибка загрузки компонента"
            subTitle="Произошла ошибка при загрузке или выполнении компонента."
            icon={<BugOutlined />}
            extra={[
              <Button type="primary" onClick={this.handleRetry} key="retry">
                <ReloadOutlined />
                Попробовать снова
              </Button>,
              <Button onClick={this.handleReload} key="reload">
                Перезагрузить страницу
              </Button>,
            ]}
          >
            <div style={{ padding: '0 32px' }}>
              <Paragraph type="secondary">
                <strong>Описание ошибки:</strong>
              </Paragraph>
              <Paragraph 
                code 
                copyable 
                style={{ 
                  backgroundColor: '#f5f5f5', 
                  padding: '8px',
                  fontSize: '12px',
                  maxHeight: '200px',
                  overflow: 'auto'
                }}
              >
                {this.state.error?.message || 'Неизвестная ошибка'}
              </Paragraph>
              
              {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                <>
                  <Paragraph type="secondary">
                    <strong>Stack trace:</strong>
                  </Paragraph>
                  <Paragraph 
                    code 
                    style={{ 
                      backgroundColor: '#f5f5f5', 
                      padding: '8px',
                      fontSize: '10px',
                      maxHeight: '300px',
                      overflow: 'auto'
                    }}
                  >
                    {this.state.errorInfo.componentStack}
                  </Paragraph>
                </>
              )}
            </div>
          </Result>
        </Card>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
