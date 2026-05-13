# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Build args for environment variables
ARG VITE_API_URL=http://localhost:3052/v1/api
ARG VITE_PUBLIC_BASE_URL=http://localhost:5173

# Create .env for build
RUN echo "VITE_API_URL=${VITE_API_URL}" > .env && \
    echo "VITE_FEATURE_FLAG_EXPERIMENTAL=true" >> .env && \
    echo "VITE_PUBLIC_BASE_URL=${VITE_PUBLIC_BASE_URL}" >> .env

# Build production bundle
RUN yarn build

# ---- Production Stage ----
FROM nginx:alpine AS production

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
