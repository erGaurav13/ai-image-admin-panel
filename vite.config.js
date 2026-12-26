import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({mode})=>{const env=loadEnv(mode,process.cwd(),''); const target=env.VITE_API_PROXY_TARGET||'http://127.0.0.1:5050';const proxy=Object.fromEntries(['/dashboard','/api/v2','/thumbs'].map(path=>[path,{target,changeOrigin:true}]));return {plugins:[react()],server:{host:'127.0.0.1',port:5173,proxy},preview:{host:'127.0.0.1',proxy}}});
