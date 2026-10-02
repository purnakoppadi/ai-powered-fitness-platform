# Stage 1: Build the React/Vite application
FROM node:20-alpine AS builder
WORKDIR /app


# Install dependencies using package-lock.json
COPY package*.json ./
RUN npm ci

# Copy the rest of the application and build
COPY . .
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Install openssl to generate a placeholder self-signed cert
RUN apk add --no-cache openssl

# Create placeholder certs so Nginx starts without errors locally.
# When deployed to Azure, the Secret Volume mount will overwrite this entire directory with the real Cloudflare certificates.
RUN mkdir -p /etc/nginx/ssl && \
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/key.pem \
    -out /etc/nginx/ssl/cert.pem \
    -subj "/CN=localhost"

# Copy the generated dist directory into nginx's web root
COPY --from=builder /app/dist /usr/share/nginx/html

# Configure Nginx with strictly separate server blocks for HTTP and HTTPS
RUN cat <<'EOF' > /etc/nginx/conf.d/default.conf
server {
    listen 80;
    
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 443 ssl;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
}
EOF

# Expose both ports
EXPOSE 80 443

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
