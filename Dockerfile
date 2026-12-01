FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Rewrites and metadata are fixed at build time.
ARG BACKEND_URL=http://gateway:8420
ARG NEXT_PUBLIC_SITE_URL
ENV STANDALONE=true BACKEND_URL=$BACKEND_URL NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
ENV PORT=3100 HOSTNAME=0.0.0.0 NODE_ENV=production
CMD ["node", "server.js"]
