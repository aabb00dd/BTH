FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.mjs ./
COPY public ./public
COPY src ./src
ARG REACT_APP_MSAL_CLIENT_ID
ARG REACT_APP_MSAL_REDIRECT_URI
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY src/nginx.conf /etc/nginx/conf.d/default.conf
