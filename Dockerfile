# select the base image
FROM node:22-slim
# select the working directory
WORKDIR /usr/local/app
# sets env variables
ENV NODE_ENV=production

# cache layer - copy node packages to current directory
COPY backend/package.json backend/package-lock.json ./

# install node packages omitting dev dependencies
RUN npm ci --omit=dev

# cache layer - copies remainder of backend folder to current directory
COPY backend ./

EXPOSE 3000
USER node
# runs command that starts the node script
CMD ["node", "index.js"]
