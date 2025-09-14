# 🚀 Руководство по развертыванию

## Структура проекта

```
admin-microfront-agregator/
├── charts/microfrontend/          # Общий Helm chart
│   ├── Chart.yaml
│   ├── values.yaml                # Базовые значения
│   ├── values-stage.yaml          # Настройки для stage (shell)
│   ├── values-prod.yaml           # Настройки для prod (shell)
│   ├── values-microfrontend-stage.yaml  # Настройки для stage (microfrontend)
│   ├── values-microfrontend-prod.yaml   # Настройки для prod (microfrontend)
│   └── templates/                 # Kubernetes манифесты
├── Dockerfile                     # Docker образ для shell
├── nginx.conf                     # Nginx конфигурация для shell
├── example-microfrontend/
│   ├── Dockerfile                 # Docker образ для микрофронта
│   └── nginx.conf                 # Nginx конфигурация для микрофронта
└── .github/workflows/             # GitHub Actions
    ├── shell-deploy.yml           # CI/CD для shell
    └── microfrontend-deploy.yml    # CI/CD для микрофронта
```

## Предварительные требования

### 1. Kubernetes кластер
- Версия 1.19+
- Ingress controller (nginx)
- cert-manager для SSL сертификатов

### 2. Docker Registry
- Доступ к Docker registry (Docker Hub, ECR, GCR, etc.)
- Учетные данные для push/pull образов

### 3. GitHub Secrets

Добавьте следующие секреты в GitHub repository:

```yaml
YC_KEY: "yandex-cloud-service-account-key-json"
CR_REGISTRY: "cr.yandex/crp0f2hu4uusc0520q40"
CR_NAME: "admin-shell" # или другое имя для микрофронта
KUBE_CONFIG: "base64-encoded-kubeconfig"
```

Опционально для SSL через GitHub Actions:
```yaml
SSL_STAGE_CERT: "base64-encoded-stage-certificate"
SSL_STAGE_KEY: "base64-encoded-stage-private-key"
SSL_PROD_CERT: "base64-encoded-prod-certificate"  
SSL_PROD_KEY: "base64-encoded-prod-private-key"
```

## Настройка

### 1. Конфигурация уже обновлена!

Все файлы уже настроены для Yandex Cloud и ваших доменов:

#### GitHub Actions:
- ✅ Используется Yandex Container Registry
- ✅ Домены настроены: `adm.x.space-21.ru` (stage), `adm.space-21.ru` (prod)
- ✅ Убраны Slack уведомления

#### Архитектура микрофронтов:
- ✅ **Shell (агрегатор)**: доступен через внешний домен
- ✅ **Микрофронты**: доступны только внутри кластера через Service DNS
- ✅ Никаких отдельных доменов для микрофронтов не требуется!

#### Схема подключения:
```
Внешний трафик → adm.space-21.ru → Shell Pod
                                      ↓
                    Shell обращается к: http://users-prod.microfrontends-prod.svc.cluster.local
                                      ↓
                                   Microfrontend Pod
```

### 2. Создайте namespaces

```bash
kubectl create namespace microfrontends-stage
kubectl create namespace microfrontends-prod
```

### 3. Настройте SSL сертификаты через certbot

```bash
# Простая ручная настройка (рекомендуется для начала)
sudo apt install certbot

# Получение сертификатов
sudo certbot certonly --manual --preferred-challenges dns -d adm.x.space-21.ru
sudo certbot certonly --manual --preferred-challenges dns -d adm.space-21.ru

# Создание Kubernetes Secrets
sudo kubectl create secret tls admin-stage-tls \
  --cert=/etc/letsencrypt/live/adm.x.space-21.ru/fullchain.pem \
  --key=/etc/letsencrypt/live/adm.x.space-21.ru/privkey.pem \
  --namespace=microfrontends-stage

sudo kubectl create secret tls admin-prod-tls \
  --cert=/etc/letsencrypt/live/adm.space-21.ru/fullchain.pem \
  --key=/etc/letsencrypt/live/adm.space-21.ru/privkey.pem \
  --namespace=microfrontends-prod
```

📖 **Подробные инструкции**: см. [SSL-SETUP.md](./SSL-SETUP.md)

## Развертывание

### Автоматическое развертывание (через GitHub Actions)

1. Push в `main` ветку автоматически запускает деплой
2. Сначала собирается и деплоится в stage
3. После успешных smoke tests деплоится в production

### Ручное развертывание

#### 1. Shell (Агрегатор)

```bash
# Stage
helm upgrade --install shell-stage ./charts/microfrontend \
  --namespace microfrontends-stage \
  --create-namespace \
  --values ./charts/microfrontend/values-stage.yaml \
  --set image.repository=cr.yandex/crp0f2hu4uusc0520q40/admin-shell \
  --set image.tag=latest

# Production
helm upgrade --install shell-prod ./charts/microfrontend \
  --namespace microfrontends-prod \
  --create-namespace \
  --values ./charts/microfrontend/values-prod.yaml \
  --set image.repository=cr.yandex/crp0f2hu4uusc0520q40/admin-shell \
  --set image.tag=v1.0.0
```

#### 2. Микрофронт (только для внутреннего доступа)

```bash
# Stage
helm upgrade --install users-stage ./charts/microfrontend \
  --namespace microfrontends-stage \
  --values ./charts/microfrontend/values-microfrontend-stage.yaml \
  --set image.repository=cr.yandex/crp0f2hu4uusc0520q40/users-microfrontend \
  --set image.tag=latest \
  --set ingress.enabled=false

# Production
helm upgrade --install users-prod ./charts/microfrontend \
  --namespace microfrontends-prod \
  --values ./charts/microfrontend/values-microfrontend-prod.yaml \
  --set image.repository=cr.yandex/crp0f2hu4uusc0520q40/users-microfrontend \
  --set image.tag=v1.0.0 \
  --set ingress.enabled=false
```

## Мониторинг и обслуживание

### Проверка статуса

```bash
# Проверка pods
kubectl get pods -n microfrontends-prod

# Проверка ingress
kubectl get ingress -n microfrontends-prod

# Логи
kubectl logs -f deployment/shell-prod -n microfrontends-prod
kubectl logs -f deployment/users-prod -n microfrontends-prod
```

### Health checks

```bash
# Shell (внешний доступ)
curl https://adm.space-21.ru/health  # Production
curl https://adm.x.space-21.ru/health  # Stage

# Microfrontend (внутренний доступ через port-forward)
kubectl port-forward svc/users-prod -n microfrontends-prod 8080:80 &
curl http://localhost:8080/health
curl http://localhost:8080/remoteEntry.js
kill %1
```

### Откат версии

```bash
# Откат shell
helm rollback shell-prod -n microfrontends-prod

# Откат микрофронта
helm rollback users-prod -n microfrontends-prod
```

## Добавление нового микрофронта

### 1. Создайте новый микрофронт проект

```bash
mkdir new-microfrontend
cd new-microfrontend
# Скопируйте structure из example-microfrontend
```

### 2. Настройте GitHub Actions

Создайте новый workflow файл по образцу `microfrontend-deploy.yml`

### 3. Разверните микрофронт (БЕЗ внешнего домена)

```bash
helm upgrade --install new-microfrontend-prod ./charts/microfrontend \
  --namespace microfrontends-prod \
  --values ./charts/microfrontend/values-microfrontend-prod.yaml \
  --set image.repository=cr.yandex/crp0f2hu4uusc0520q40/new-microfrontend \
  --set app.name=new-microfrontend \
  --set ingress.enabled=false
```

### 4. Обновите shell конфигурацию

В `src/config/microfrontendRegistry.ts` добавьте:

```typescript
newMicrofrontend: {
  name: 'newMicrofrontend',
  displayName: 'Новый модуль',
  // Используем внутренний Service DNS
  url: process.env.NODE_ENV === 'production' 
    ? 'http://new-microfrontend-prod.microfrontends-prod.svc.cluster.local'
    : process.env.NODE_ENV === 'staging'
    ? 'http://new-microfrontend-stage.microfrontends-stage.svc.cluster.local'  
    : 'http://localhost:3002', // для локальной разработки
  path: '/new-module',
  icon: 'SettingOutlined',
  description: 'Описание нового модуля',
  version: '1.0.0',
},
```

**🎯 Главное преимущество**: Никаких дополнительных доменов! Все микрофронты работают внутри кластера.

## Безопасность

1. **Network Policies** - ограничивают сетевой трафик между pods
2. **Pod Security Standards** - ограничения на уровне pod
3. **CORS настройки** - корректные заголовки для микрофронтов
4. **SSL/TLS** - автоматические сертификаты через cert-manager
5. **Non-root containers** - контейнеры запускаются от непривилегированного пользователя

## Troubleshooting

### Частые проблемы

1. **CORS ошибки** - проверьте nginx конфигурацию и ingress annotations
2. **Module Federation ошибки** - убедитесь что remoteEntry.js доступен и не кэшируется
3. **SSL проблемы** - проверьте cert-manager и ClusterIssuer
4. **Resource limits** - увеличьте лимиты CPU/памяти если нужно

### Полезные команды

```bash
# Проверка событий
kubectl get events -n microfrontends-prod --sort-by=.metadata.creationTimestamp

# Описание pod
kubectl describe pod <pod-name> -n microfrontends-prod

# Exec в контейнер
kubectl exec -it <pod-name> -n microfrontends-prod -- /bin/sh
```
