# ─── Stage 1: Build React Frontend ───
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ─── Stage 2: Production Server ───
FROM node:18-alpine
WORKDIR /app

# Copy backend
COPY backend/package.json ./
RUN npm install --production

COPY backend/server.js ./

# Copy built frontend into backend's public folder
COPY --from=frontend-build /app/frontend/build ./public

# Cloud Run uses port 8080
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
