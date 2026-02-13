FROM node:22-alpine AS build
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/tsconfig.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
COPY apps/bidder/package.json apps/bidder/tsconfig.json ./apps/bidder/
COPY apps/bidder/src ./apps/bidder/src
RUN npm install
RUN npm run build -w @dsp/shared && npm run build -w @dsp/bidder

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/apps/bidder/dist ./apps/bidder/dist
COPY --from=build /app/apps/bidder/package.json ./apps/bidder/package.json
CMD ["node", "apps/bidder/dist/index.js"]
