#!/bin/sh
PROJECT_ROOT=$(dirname -- $0)
cd $PROJECT_ROOT
npm run build
rm -rf dist/cloudflare-pages
mkdir -p dist/cloudflare-pages/_worker.js
cp -R dist/client/* dist/cloudflare-pages
cp -R dist/server/* dist/cloudflare-pages/_worker.js
npx wrangler pages deploy dist/cloudflare-pages --project-name yokie
