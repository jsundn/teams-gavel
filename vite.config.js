import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({base:'/teams-gavel/',build:{outDir:'docs',rollupOptions:{input:{main:resolve('index.html'),config:resolve('config.html')}}}});
