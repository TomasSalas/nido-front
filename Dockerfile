# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
RUN corepack enable && corepack prepare pnpm@11.22.0 --activate
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

ARG VITE_API_URL=https://nido-backend-1091430106802.southamerica-west1.run.app
ENV VITE_API_URL=$VITE_API_URL

COPY index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json .env.production ./
COPY public ./public
COPY src ./src
RUN pnpm build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORT=8080
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
