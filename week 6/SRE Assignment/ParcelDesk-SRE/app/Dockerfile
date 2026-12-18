FROM node:22-alpine
WORKDIR /app
COPY server.js traffic.js ./
COPY public ./public
USER node
ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
CMD ["node","server.js"]
