# syntax=docker/dockerfile:1.7

FROM composer:2.8 AS composer-deps
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-scripts \
    --no-autoloader \
    --prefer-dist \
    --no-interaction

FROM php:8.4-cli-bookworm AS frontend-builder
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    unzip \
    && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer
COPY --from=composer-deps /app/vendor /app/vendor
COPY . .

ENV DB_CONNECTION=sqlite \
    DB_DATABASE=:memory: \
    APP_ENV=production

RUN composer dump-autoload --optimize --no-dev --no-interaction \
    && php artisan package:discover --ansi \
    && npm ci --no-audit --no-fund \
    && npm run build

FROM dunglas/frankenphp:1-php8.4-bookworm AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    poppler-utils \
    supervisor \
    && rm -rf /var/lib/apt/lists/* \
    && install-php-extensions \
    pdo_pgsql \
    pgsql \
    pdo_sqlite \
    zip \
    bcmath \
    intl \
    pcntl \
    opcache

COPY --from=frontend-builder /app/vendor /app/vendor
COPY --from=frontend-builder /app/public/build /app/public/build
COPY --from=frontend-builder /app/resources/js/actions /app/resources/js/actions
COPY --from=frontend-builder /app/resources/js/routes /app/resources/js/routes
COPY . /app

COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh /etc/supervisor/conf.d/supervisord.conf \
    && chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p /app/storage/app/temp \
       /app/storage/framework/cache/data \
       /app/storage/framework/sessions \
       /app/storage/framework/views \
       /app/storage/logs \
       /app/bootstrap/cache \
       /data/caddy /config/caddy \
    && php /app/artisan package:discover --ansi \
    && chown -R www-data:www-data /app/storage /app/bootstrap/cache /data /config

USER www-data

ENV APP_ENV=production \
    APP_DEBUG=false \
    XDG_DATA_HOME=/data \
    XDG_CONFIG_HOME=/config

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD php -r "exit(@file_get_contents('http://127.0.0.1:8000/up') === false ? 1 : 0);"

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
