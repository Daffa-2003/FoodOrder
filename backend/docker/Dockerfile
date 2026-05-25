FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:18-alpine AS production

WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY src ./src
COPY package*.json ./

EXPOSE 3000
CMD ["node", "src/app.js"]