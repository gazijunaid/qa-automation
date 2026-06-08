# ─────────────────────────────────────────────────────────────────
# Enterprise QA Automation — Docker Image
# Author: Junaid Gazi | Softwallet Innovative Technologies
# ─────────────────────────────────────────────────────────────────

FROM mcr.microsoft.com/playwright:v1.44.0-jammy

LABEL maintainer="Junaid Gazi"
LABEL description="Enterprise QA Automation Framework - OrangeHRM"
LABEL version="1.0.0"

# Set working directory
WORKDIR /app

# Install dependencies first (layer cache optimisation)
COPY package*.json ./
RUN npm ci

# Install Playwright browsers
RUN npx playwright install --with-deps chromium firefox webkit

# Copy project files
COPY . .

# Create required directories
RUN mkdir -p \
    reports \
    allure-results \
    allure-report \
    test-results/screenshots \
    playwright/.auth

# Set environment defaults (override via docker run -e or --env-file)
ENV BASE_URL=https://opensource-demo.orangehrmlive.com
ENV ADMIN_USERNAME=Admin
ENV ADMIN_PASSWORD=admin123
ENV CI=true
ENV NODE_ENV=test

# Default: run all UI + API + security tests
CMD ["npx", "playwright", "test", "--reporter=html,allure-playwright,list"]
