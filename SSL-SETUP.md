# 🔒 Настройка SSL сертификатов через certbot

## Вариант 1: Автоматическая настройка certbot в Kubernetes

### 1. Создаем CronJob для автоматического обновления сертификатов

```yaml
# ssl-certbot-cronjob.yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: certbot-renewal
  namespace: default
spec:
  schedule: "0 12 * * *"  # Проверяем каждый день в 12:00
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: certbot
            image: certbot/certbot:latest
            command:
            - /bin/sh
            - -c
            - |
              # Обновляем сертификаты для stage
              certbot certonly --webroot \
                --webroot-path=/var/www/certbot \
                --email your-email@space-21.ru \
                --agree-tos \
                --no-eff-email \
                -d adm.x.space-21.ru
              
              # Обновляем сертификаты для prod  
              certbot certonly --webroot \
                --webroot-path=/var/www/certbot \
                --email your-email@space-21.ru \
                --agree-tos \
                --no-eff-email \
                -d adm.space-21.ru
                
              # Копируем сертификаты в Kubernetes Secrets
              kubectl create secret tls admin-stage-tls \
                --cert=/etc/letsencrypt/live/adm.x.space-21.ru/fullchain.pem \
                --key=/etc/letsencrypt/live/adm.x.space-21.ru/privkey.pem \
                --namespace=microfrontends-stage \
                --dry-run=client -o yaml | kubectl apply -f -
                
              kubectl create secret tls admin-prod-tls \
                --cert=/etc/letsencrypt/live/adm.space-21.ru/fullchain.pem \
                --key=/etc/letsencrypt/live/adm.space-21.ru/privkey.pem \
                --namespace=microfrontends-prod \
                --dry-run=client -o yaml | kubectl apply -f -
            volumeMounts:
            - name: certbot-data
              mountPath: /etc/letsencrypt
            - name: webroot
              mountPath: /var/www/certbot
          volumes:
          - name: certbot-data
            persistentVolumeClaim:
              claimName: certbot-data
          - name: webroot
            persistentVolumeClaim:
              claimName: webroot-data
          restartPolicy: OnFailure
```

### 2. Создаем PersistentVolumes для certbot

```yaml
# certbot-pvc.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: certbot-data
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: webroot-data
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 100Mi
```

### 3. Настраиваем nginx для ACME challenge

Добавьте в nginx конфигурацию (в ConfigMap):

```nginx
# Добавьте в location блок nginx.conf
location /.well-known/acme-challenge/ {
    root /var/www/certbot;
    try_files $uri =404;
}
```

## Вариант 2: Ручная настройка (проще для начала)

### 1. Получение сертификатов на локальной машине

```bash
# Установка certbot
sudo apt update
sudo apt install certbot

# Получение сертификата для stage
sudo certbot certonly --manual \
  --preferred-challenges dns \
  -d adm.x.space-21.ru

# Получение сертификата для prod  
sudo certbot certonly --manual \
  --preferred-challenges dns \
  -d adm.space-21.ru
```

### 2. Создание Kubernetes Secrets

```bash
# Для stage окружения
sudo kubectl create secret tls admin-stage-tls \
  --cert=/etc/letsencrypt/live/adm.x.space-21.ru/fullchain.pem \
  --key=/etc/letsencrypt/live/adm.x.space-21.ru/privkey.pem \
  --namespace=microfrontends-stage

# Для production окружения
sudo kubectl create secret tls admin-prod-tls \
  --cert=/etc/letsencrypt/live/adm.space-21.ru/fullchain.pem \
  --key=/etc/letsencrypt/live/adm.space-21.ru/privkey.pem \
  --namespace=microfrontends-prod
```

### 3. Добавление в GitHub Secrets (альтернатива)

Если хотите управлять сертификатами через GitHub Actions:

```bash
# Кодируем сертификаты в base64
cat /etc/letsencrypt/live/adm.x.space-21.ru/fullchain.pem | base64 -w 0
cat /etc/letsencrypt/live/adm.x.space-21.ru/privkey.pem | base64 -w 0

cat /etc/letsencrypt/live/adm.space-21.ru/fullchain.pem | base64 -w 0  
cat /etc/letsencrypt/live/adm.space-21.ru/privkey.pem | base64 -w 0
```

Добавьте в GitHub Secrets:
- `SSL_STAGE_CERT` - stage сертификат (base64)
- `SSL_STAGE_KEY` - stage ключ (base64)
- `SSL_PROD_CERT` - prod сертификат (base64)
- `SSL_PROD_KEY` - prod ключ (base64)

## Вариант 3: Интеграция с GitHub Actions

Добавьте в GitHub Actions workflow:

```yaml
- name: Create SSL Secrets
  run: |
    # Создаем секреты для SSL сертификатов
    echo "${{ secrets.SSL_STAGE_CERT }}" | base64 -d > stage_cert.pem
    echo "${{ secrets.SSL_STAGE_KEY }}" | base64 -d > stage_key.pem
    
    kubectl create secret tls admin-stage-tls \
      --cert=stage_cert.pem \
      --key=stage_key.pem \
      --namespace=microfrontends-stage \
      --dry-run=client -o yaml | kubectl apply -f -
      
    echo "${{ secrets.SSL_PROD_CERT }}" | base64 -d > prod_cert.pem
    echo "${{ secrets.SSL_PROD_KEY }}" | base64 -d > prod_key.pem
    
    kubectl create secret tls admin-prod-tls \
      --cert=prod_cert.pem \
      --key=prod_key.pem \
      --namespace=microfrontends-prod \
      --dry-run=client -o yaml | kubectl apply -f -
      
    # Удаляем временные файлы
    rm -f stage_cert.pem stage_key.pem prod_cert.pem prod_key.pem
```

## Автоматическое обновление

### Скрипт для обновления сертификатов

```bash
#!/bin/bash
# update-ssl.sh

set -e

echo "Обновление SSL сертификатов..."

# Обновляем сертификаты
certbot renew --quiet

# Проверяем, обновились ли сертификаты
if [ $? -eq 0 ]; then
    echo "Сертификаты обновлены успешно"
    
    # Обновляем Kubernetes секреты
    kubectl create secret tls admin-stage-tls \
      --cert=/etc/letsencrypt/live/adm.x.space-21.ru/fullchain.pem \
      --key=/etc/letsencrypt/live/adm.x.space-21.ru/privkey.pem \
      --namespace=microfrontends-stage \
      --dry-run=client -o yaml | kubectl apply -f -
      
    kubectl create secret tls admin-prod-tls \
      --cert=/etc/letsencrypt/live/adm.space-21.ru/fullchain.pem \
      --key=/etc/letsencrypt/live/adm.space-21.ru/privkey.pem \
      --namespace=microfrontends-prod \
      --dry-run=client -o yaml | kubectl apply -f -
      
    echo "Kubernetes секреты обновлены"
else
    echo "Ошибка при обновлении сертификатов"
    exit 1
fi
```

### Добавление в crontab

```bash
# Редактируем crontab
crontab -e

# Добавляем строку (проверка каждый день в 03:00)
0 3 * * * /path/to/update-ssl.sh >> /var/log/ssl-renewal.log 2>&1
```

## Проверка

```bash
# Проверяем сертификаты
openssl s_client -connect adm.x.space-21.ru:443 -servername adm.x.space-21.ru
openssl s_client -connect adm.space-21.ru:443 -servername adm.space-21.ru

# Проверяем секреты в Kubernetes
kubectl get secrets -n microfrontends-stage | grep tls
kubectl get secrets -n microfrontends-prod | grep tls

# Проверяем срок действия
kubectl get secret admin-stage-tls -n microfrontends-stage -o jsonpath='{.data.tls\.crt}' | base64 -d | openssl x509 -noout -dates
```

## Рекомендации

1. **Начните с варианта 2** (ручная настройка) для быстрого запуска
2. **Переходите на вариант 1** (автоматический) для production
3. **Всегда делайте backup** сертификатов
4. **Мониторьте срок действия** сертификатов
5. **Тестируйте обновление** на stage перед production
