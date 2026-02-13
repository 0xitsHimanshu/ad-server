FROM node:22-alpine AS build
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/tsconfig.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
COPY apps/control-plane/package.json apps/control-plane/tsconfig.json ./apps/control-plane/
COPY apps/control-plane/src ./apps/control-plane/src
RUN npm install
RUN npm run build -w @dsp/shared && npm run build -w @dsp/control-plane

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/apps/control-plane/dist ./apps/control-plane/dist
COPY --from=build /app/apps/control-plane/package.json ./apps/control-plane/package.json
CMD ["node", "apps/control-plane/dist/index.js"]
