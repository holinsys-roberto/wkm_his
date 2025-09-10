FROM node:18-alpine

# Install system dependencies
RUN apk add --no-cache \
    xvfb \
    ttf-dejavu \
    ttf-droid \
    ttf-freefont \
    ttf-liberation \
    fontconfig \
    wget \
    ca-certificates \
    libc6-compat

# Install wkhtmltopdf from official binary
RUN wget -q https://github.com/wkhtmltopdf/packaging/releases/download/0.12.6.1-2/wkhtmltox-0.12.6.1-2.alpine3.17-x86_64.apk && \
    apk add --allow-untrusted wkhtmltox-0.12.6.1-2.alpine3.17-x86_64.apk && \
    rm wkhtmltox-0.12.6.1-2.alpine3.17-x86_64.apk && \
    ln -s /usr/local/bin/wkhtmltopdf /usr/bin/wkhtmltopdf

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
