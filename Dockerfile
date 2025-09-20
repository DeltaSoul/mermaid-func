# Imagen base oficial de Azure Functions para Node.js 20 (runtime v4)
FROM mcr.microsoft.com/azure-functions/node:4-node20

# Variables para Puppeteer/Mermaid: evitar descarga y apuntar a Chromium del sistema
ENV NODE_ENV=production \
    PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# Instalar Chromium y librerías requeridas por headless Chromium
USER root
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      chromium \
      fonts-liberation \
      libasound2 \
      libatk1.0-0 \
      libatk-bridge2.0-0 \
      libcairo2 \
      libcups2 \
      libdbus-1-3 \
      libdrm2 \
      libexpat1 \
      libgbm1 \
      libglib2.0-0 \
      libnspr4 \
      libnss3 \
      libpango-1.0-0 \
      libx11-6 \
      libx11-xcb1 \
      libxcomposite1 \
      libxdamage1 \
      libxext6 \
      libxfixes3 \
      libxrandr2 \
      libxrender1 \
      libxshmfence1 \
      xdg-utils && \
    rm -rf /var/lib/apt/lists/*

# Directorio donde Azure Functions busca el código
WORKDIR /home/site/wwwroot

# Instalar dependencias (dentro del contenedor)
COPY package.json ./
RUN npm install --omit=dev

# Copiar el resto del proyecto (funciones, host.json, puppeteer-config.json, etc.)
COPY . .

# No definimos CMD/ENTRYPOINT: la imagen base ya arranca el host de Functions
