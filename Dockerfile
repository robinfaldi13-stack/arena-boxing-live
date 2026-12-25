FROM node:22-alpine
WORKDIR /app
COPY connector/package.json connector/package-lock.json ./connector/
RUN cd connector && npm ci --omit=dev
COPY index.html ./index.html
COPY connector/server.js connector/mapping.js ./connector/
ENV NODE_ENV=production TIKTOK_USERNAME=maujadiwibu
EXPOSE 8787
CMD ["node", "connector/server.js"]
