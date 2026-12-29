FROM node:24

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Prisma needs DATABASE_URL to load its config, but generate never connects.
# Passing it inline keeps it out of the final image.
RUN DATABASE_URL="postgresql://jeremy:jeremy@localhost:5432/orders?schema=public" \
    npx prisma generate && npm run build

CMD ["node", "dist/main.js"]