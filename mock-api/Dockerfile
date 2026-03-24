FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY mock-api ./mock-api

ENV MOCK_API_PORT=4000
EXPOSE 4000

CMD ["node", "mock-api/server.js"]
