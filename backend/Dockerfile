# Backend Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files from root directory
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy backend source code
COPY backend/ ./backend/

# Copy .env file
COPY .env ./

# Create uploads directory
RUN mkdir -p uploads/complaints

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "backend/src/main.js"]
