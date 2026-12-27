// Modeller: GLB dosyaları gzip + base64 olarak JSON içinde durur (data/m_*.json); herkeste sorunsuz yüklensin diye
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const L=new GLTFLoader();
export async function loadGlb(name){const j=await(await fetch(`data/m_${name}.json`)).json(),s=atob(j.gz),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return L.parseAsync(b,'')}
