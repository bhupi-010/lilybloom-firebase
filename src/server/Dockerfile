# Use lightweight Node.js base
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# ✅ Copy Prisma schema BEFORE npm install
COPY prisma ./prisma

# Install dependencies (postinstall can now find schema)
RUN npm ci

# Copy rest of the project
COPY . .

# Generate Prisma client (safe + explicit)
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Set environment variables
ENV PORT=5000
EXPOSE 5000

# Run migrations, seed once if DB empty (SEED_ONCE=1), then start server
CMD ["sh", "-c", "npx prisma migrate deploy && (npm run seed || true) && node dist/server.js"]
