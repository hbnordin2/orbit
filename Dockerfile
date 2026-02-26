FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 3001
ENV HOSTNAME=0.0.0.0
ENV PORT=3001
ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3001

CMD ["pnpm", "dev"]
