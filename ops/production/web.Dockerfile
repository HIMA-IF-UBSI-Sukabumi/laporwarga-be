FROM node:24-alpine AS builder

WORKDIR /app

COPY files/web/package*.json ./
RUN npm ci

COPY files/web/ .
RUN npm run build

FROM nginx:1.27-alpine

COPY ops/production/nginx.conf /etc/nginx/conf.d/default.conf
# Vite builds to dist/ (change to /app/build if using Create React App)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
