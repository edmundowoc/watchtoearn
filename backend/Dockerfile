# Dockerfile dla backendu
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* .npmrc* ./
RUN npm i --production=false
COPY prisma ./prisma
COPY tsconfig.json ./tsconfig.json
COPY src ./src
RUN npx prisma generate
RUN npm run build
EXPOSE 4000
CMD ["node", "dist/index.js"]
