FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci && npx prisma generate
COPY shared ./shared
COPY src ./src
COPY scripts ./scripts
COPY tests ./tests
EXPOSE 3000
CMD ["npm", "start"]
