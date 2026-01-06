FROM node:20-alpine

WORKDIR /app

# Install root dependencies
COPY package*.json ./
RUN npm install

# Install service dependencies
RUN npm run install:services

# Copy source
COPY . .

ENV NODE_ENV=production

# Gateway listens on 3000 by default
EXPOSE 3000

# Start all services (gateway + microservices)
CMD ["npm", "run", "start:all"]

