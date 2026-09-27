# Stage 1: Build the React/Vite application
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build arguments for Vite environment variables
ARG VITE_API_URL
ARG VITE_KEYCLOAK_AUTH_URL
ARG VITE_KEYCLOAK_TOKEN_URL
ARG VITE_REDIRECT_URI

# Map build arguments to environment variables during the build process
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_KEYCLOAK_AUTH_URL=$VITE_KEYCLOAK_AUTH_URL
ENV VITE_KEYCLOAK_TOKEN_URL=$VITE_KEYCLOAK_TOKEN_URL
ENV VITE_REDIRECT_URI=$VITE_REDIRECT_URI

# Install dependencies using package-lock.json
COPY package*.json ./
RUN npm ci

# Copy the rest of the application and build
COPY . .
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Copy the generated dist directory into nginx's web root
COPY --from=builder /app/dist /usr/share/nginx/html

# Configure Nginx to support Single Page Application (SPA) client-side routing
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Expose port 80 for Nginx
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
