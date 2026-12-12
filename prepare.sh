#!/usr/bin/env bash
set -euo pipefail
ROOT="$PWD"
ARCHIVE_URL="https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/main/brainrot-heist-online-deploy.tar.gz"
ARCHIVE="/tmp/brainrot-heist-online-deploy.tar.gz"
curl -fsSL --retry 3 --retry-delay 2 "$ARCHIVE_URL" -o "$ARCHIVE"
rm -rf "$ROOT/brainrot-heist"
mkdir -p "$ROOT/brainrot-heist"
tar -xzf "$ARCHIVE" -C "$ROOT/brainrot-heist"
cd "$ROOT/brainrot-heist"

node --input-type=module <<'NODE'
import fs from 'node:fs';
const read = (file) => fs.readFileSync(file, 'utf8');
const write = (file, value) => fs.writeFileSync(file, value);
function replaceBlock(source, start, end, replacement, label) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Missing source section: ' + label);
  return source.slice(0, a) + replacement + '\n' + source.slice(b);
}
const pkg = JSON.parse(read('package.json'));
pkg.dependencies = { ...(pkg.dependencies || {}), three: '0.170.0' };
write('package.json', JSON.stringify(pkg, null, 2) + '\n');
let main = read('src/main.js');
const imports = [
  ["import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';", "import * as THREE from 'three';"],
  ["import { FBXLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/FBXLoader.js';", "import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';"],
  ["import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';", "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';"]
];
for (const [before, after] of imports) {
  if (!main.includes(before)) throw new Error('Missing Three.js import: ' + before);
  main = main.replace(before, after);
}
const progressHelpers = [
"function progress(p,text){$('load-progress').style.width=Math.max(0,Math.min(100,p))+'%';if(text)$('loading-text').textContent=text}",
"const LOAD_ASSET_BYTES = Object.freeze({map:513340,catalog:8608,defaultModel:9997060});",
"const loadMonitor = {startedAt:0,completedBytes:0,activeBytes:0,totalBytes:Object.values(LOAD_ASSET_BYTES).reduce((a,b)=>a+b,0),samples:[],lastByteAt:0,lastBytes:0,timer:null,finished:false};",
"function formatLoadTime(ms){const n=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(n/3600),m=Math.floor((n%3600)/60),s=n%60;return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')}",
"function formatLoadBytes(bytes){if(bytes>=1048576)return (bytes/1048576).toFixed(2)+' MB';if(bytes>=1024)return (bytes/1024).toFixed(1)+' KB';return Math.max(0,Math.round(bytes))+' B'}",
"function currentLoadBytes(){return Math.min(loadMonitor.totalBytes,loadMonitor.completedBytes+loadMonitor.activeBytes)}",
"function recordLoadSample(){const now=performance.now(),bytes=currentLoadBytes(),last=loadMonitor.samples[loadMonitor.samples.length-1];if(!last||bytes>last.bytes){loadMonitor.lastByteAt=now;loadMonitor.lastBytes=bytes}loadMonitor.samples.push({time:now,bytes});while(loadMonitor.samples.length>2&&now-loadMonitor.samples[0].time>12000)loadMonitor.samples.shift()}",
"function updateLoadingStats(){",
" if(!loadMonitor.startedAt||loadMonitor.finished)return;",
" const now=performance.now(),elapsed=now-loadMonitor.startedAt,loaded=currentLoadBytes(),total=Math.max(1,loadMonitor.totalBytes),remaining=Math.max(0,total-loaded);",
" const samples=loadMonitor.samples,first=samples[0],last=samples[samples.length-1],span=first&&last?(last.time-first.time)/1000:0;",
" let speed=span>=1?Math.max(0,(last.bytes-first.bytes)/span):0;if(speed<32&&elapsed>=2500&&loaded>0)speed=loaded/(elapsed/1000);",
" if($('load-elapsed'))$('load-elapsed').textContent=formatLoadTime(elapsed);",
" if($('load-speed'))$('load-speed').textContent=speed>0?formatLoadBytes(speed)+' / ث':'جارٍ القياس…';",
" const stalled=loadMonitor.lastByteAt>0&&now-loadMonitor.lastByteAt>15000&&remaining>0;",
" if($('load-remaining'))$('load-remaining').textContent=remaining===0?'جارٍ التجهيز…':stalled?'التحميل بطيء':speed>0?formatLoadTime(remaining/speed*1000):'جارٍ حسابه…';",
" if($('load-detail'))$('load-detail').textContent=stalled?'لم يصل تقدم جديد منذ 15 ثانية. سيُستخدم البديل تلقائيًا إذا انتهت مهلة التحميل.':formatLoadBytes(loaded)+' من '+formatLoadBytes(total)+' تم تنزيلها';",
" $('load-progress').style.width=Math.max(4,Math.min(94,4+(loaded/total)*90))+'%';",
"}",
"function startLoadingStats(){loadMonitor.startedAt=performance.now();loadMonitor.completedBytes=0;loadMonitor.activeBytes=0;loadMonitor.totalBytes=Object.values(LOAD_ASSET_BYTES).reduce((a,b)=>a+b,0);loadMonitor.samples=[];loadMonitor.lastByteAt=loadMonitor.startedAt;loadMonitor.lastBytes=0;loadMonitor.finished=false;recordLoadSample();clearInterval(loadMonitor.timer);loadMonitor.timer=setInterval(updateLoadingStats,250);updateLoadingStats()}",
"function finishLoadingStats(){loadMonitor.finished=true;clearInterval(loadMonitor.timer);const elapsed=performance.now()-loadMonitor.startedAt;if($('load-elapsed'))$('load-elapsed').textContent=formatLoadTime(elapsed);if($('load-remaining'))$('load-remaining').textContent='00:00:00';if($('load-detail'))$('load-detail').textContent='اكتمل تجهيز ملفات العالم بنجاح';if($('load-progress'))$('load-progress').style.width='100%'}",
"function trackLoadAsset(expectedBytes){let active=true,lastRatio=0;return {onProgress(event){if(!active)return;const loaded=Math.max(0,Number(event?.loaded)||0),reportedTotal=Math.max(0,Number(event?.total)||0),ratio=Math.max(lastRatio,Math.min(1,loaded/(reportedTotal||expectedBytes)));lastRatio=ratio;loadMonitor.activeBytes=ratio*expectedBytes;recordLoadSample();updateLoadingStats()},complete(){if(!active)return;active=false;loadMonitor.completedBytes+=expectedBytes;loadMonitor.activeBytes=0;recordLoadSample();updateLoadingStats()},skip(){if(!active)return;active=false;loadMonitor.totalBytes=Math.max(loadMonitor.completedBytes,loadMonitor.totalBytes-expectedBytes);loadMonitor.activeBytes=0;recordLoadSample();updateLoadingStats()}}}",
"function disposeLateAsset(asset){const root=asset?.scene||asset;root?.traverse?.(object=>{object.geometry?.dispose?.();const mats=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);mats.forEach(material=>{for(const value of Object.values(material)){if(value?.isTexture)value.dispose?.()}material.dispose?.()})})}",
"function loadWithTimeout(loader,url,onProgress,timeoutMs,label){return new Promise((resolve,reject)=>{let settled=false;const timeout=setTimeout(()=>{settled=true;reject(new Error('انتهت مهلة تحميل '+label))},timeoutMs);loader.load(url,asset=>{if(settled){disposeLateAsset(asset);return}settled=true;clearTimeout(timeout);resolve(asset)},event=>{if(!settled)onProgress(event)},error=>{if(settled)return;settled=true;clearTimeout(timeout);reject(error instanceof Error?error:new Error('تعذر تحميل '+label))})})}"
].join('\n');
main = replaceBlock(main, "function progress(p,text){", "\nfunction mat(", progressHelpers, "loading progress helpers");
const bootBlock = [
"async function boot(){",
"  startLoadingStats();",
"  initRenderer(); progress(4,'تهيئة محرك Three.js…');",
"  buildLighting(); buildGround(); buildBases(); buildConveyor(); buildPlayer();",
"  progress(5,'تحميل خريطة Steal a Brainrot الأصلية…');",
"  await loadMap();",
"  progress(9,'تحميل كتالوج الشخصيات…');",
"  await loadCatalog();",
"  progress(10,'تحميل نماذج الشخصيات ثلاثية الأبعاد…');",
"  await loadDefaultModels();",
"  progress(96,'تجهيز أنظمة اللعبة…');",
"  setupUI(); seedNpcBases(); restoreOwnedBase(); spawnBrainrot(true); spawnBrainrot(true); spawnBrainrot(true);",
"  setupInputs(); setupNetworkHooks(); updateHUD(); renderHotbar();",
"  progress(100,'اكتمل التحميل'); finishLoadingStats();",
"  setTimeout(()=>$('loading').classList.add('hidden'),450);",
"  renderer.setAnimationLoop(tick);",
"}"
].join('\n');
main = replaceBlock(main, "async function boot(){", "\nfunction initRenderer()", bootBlock, "boot");
const mapBlock = [
"async function loadMap(){",
" const tracked=trackLoadAsset(LOAD_ASSET_BYTES.map);",
" try{",
"  const loader=new FBXLoader();loader.setResourcePath('/assets/map/textures/');",
"  const fbx=await loadWithTimeout(loader,'/assets/map/source/Steal a Brainrot Map.fbx',tracked.onProgress,45000,'الخريطة ثلاثية الأبعاد');tracked.complete();",
"  fbx.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())}m.side=THREE.DoubleSide})}}});",
"  const box=new THREE.Box3().setFromObject(fbx);const size=box.getSize(new THREE.Vector3());const max=Math.max(size.x,size.y,size.z);const scale=max>260?260/max:max<80?150/max:1;",
"  fbx.scale.setScalar(scale);fbx.updateMatrixWorld(true);const scaledBox=new THREE.Box3().setFromObject(fbx);const center=scaledBox.getCenter(new THREE.Vector3());fbx.position.x-=center.x;fbx.position.z-=center.z;fbx.position.y-=scaledBox.min.y;",
"  fbx.traverse(o=>{if(o.isMesh)o.frustumCulled=true});scene.add(fbx);worldMap=fbx;toast('تم تحميل خريطة اللعبة الأصلية');",
" }catch(err){tracked.skip();console.error('Map load failed',err);toast('تعذر تحميل FBX — تم تشغيل أرضية بديلة');buildFallbackMap()}",
"}"
].join('\n');
main = replaceBlock(main, "async function loadMap(){", "\nfunction buildFallbackMap()", mapBlock, "loadMap");
const catalogBlock = [
"async function loadCatalog(){",
" const tracked=trackLoadAsset(LOAD_ASSET_BYTES.catalog);",
" try{const response=await fetch('/assets/models/catalog.json',{cache:'force-cache'});if(!response.ok)throw new Error('Catalog request failed: '+response.status);const data=await response.json();catalog=Array.isArray(data)?data:(data.characters||[]);tracked.complete()}",
" catch(error){console.warn('Catalog unavailable; using built-in list',error);catalog=CHARACTER_POOL.map(x=>x[0]);tracked.skip()}",
"}"
].join('\n');
main = replaceBlock(main, "async function loadCatalog(){", "\nasync function loadDefaultModels()", catalogBlock, "loadCatalog");
const modelBlock = [
"async function loadDefaultModels(){",
" const tracked=trackLoadAsset(LOAD_ASSET_BYTES.defaultModel);",
" try{",
"  const gltf=await loadWithTimeout(new GLTFLoader(),'/assets/models/Default.glb',tracked.onProgress,90000,'النموذج ثلاثي الأبعاد');tracked.complete();modelRoot=gltf.scene;",
"  modelRoot.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=true}});",
"  modelRoot.updateMatrixWorld(true);modelRoot.traverse(o=>{if(o.name&&o.isObject3D&&o!==modelRoot)modelNodes.set(o.name,o)});",
" }catch(e){tracked.skip();console.error('GLB load failed',e);toast('تعذر تحميل نموذج GLB — سيتم استخدام مجسمات مؤقتة')}",
"}"
].join('\n');
main = replaceBlock(main, "async function loadDefaultModels(){", "\nfunction buildBases()", modelBlock, "loadDefaultModels");
const worldSetupBlock = [
"function buildConveyor(){",
" centerBelt=new THREE.Group();centerBelt.name='Central Conveyor';",
" const belt=new THREE.Mesh(new THREE.BoxGeometry(14,.35,48),mat(0x263b36,.62,.15));belt.position.set(0,-.02,-13);centerBelt.add(belt);",
" const deck=new THREE.Mesh(new THREE.BoxGeometry(12,.12,46),mat(0x536b5e,.7,.1));deck.position.set(0,.19,-13);centerBelt.add(deck);",
" for(const x of [-6.4,6.4]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.35,.8,48),mat(0x9ab6a4,.4,.25));rail.position.set(x,.48,-13);centerBelt.add(rail)}",
" for(let z=-34;z<=8;z+=4){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.22,.035,1.6),new THREE.MeshBasicMaterial({color:0xffd05b}));stripe.position.set(0,.27,z);centerBelt.add(stripe)}",
" scene.add(centerBelt);",
"}",
"function buildPlayer(){",
" player=new THREE.Group();player.name='Player';player.userData={jumpV:0,speedUntil:0,gravityUntil:0,cloakUntil:0,stunnedUntil:0};",
" playerMesh=new THREE.Group();",
" const skin=mat(0xe9b98e,.72),shirt=mat(0x39b7a0,.72),pants=mat(0x344a77,.8),shoe=mat(0x20272b,.7);",
" const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.58,1.05,4,8),shirt);torso.position.y=1.35;playerMesh.add(torso);",
" const head=new THREE.Mesh(new THREE.SphereGeometry(.43,16,12),skin);head.position.y=2.38;playerMesh.add(head);",
" const hair=new THREE.Mesh(new THREE.SphereGeometry(.45,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0x30251f));hair.position.y=2.53;playerMesh.add(hair);",
" for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.68,3,6),shirt);arm.position.set(side*.73,1.42,0);arm.rotation.z=side*.12;playerMesh.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.72,3,6),pants);leg.position.set(side*.25,.48,0);playerMesh.add(leg);const foot=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.62),shoe);foot.position.set(side*.25,.12,.12);playerMesh.add(foot)}",
" const eyeMat=new THREE.MeshBasicMaterial({color:0x182020});for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),eyeMat);eye.position.set(side*.15,2.4,.38);playerMesh.add(eye)}",
" player.add(playerMesh);",
" playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.78,24),new THREE.MeshBasicMaterial({color:0x07100e,transparent:true,opacity:.28,depthWrite:false}));playerShadow.rotation.x=-Math.PI/2;playerShadow.position.y=.025;player.add(playerShadow);",
" player.position.set(0,0,7);scene.add(player);",
"}"
].join('\n');
const basesMarker = '\nfunction buildBases()';
if (!main.includes(basesMarker)) throw new Error('Missing buildBases insertion point');
main = main.replace(basesMarker, '\n' + worldSetupBlock + basesMarker);
const oldCatch = "boot().catch(err=>{console.error(err);$('loading-text').textContent='تعذر تشغيل اللعبة: '+err.message;progress(100)});";
const newCatch = "boot().catch(err=>{console.error(err);clearInterval(loadMonitor.timer);$('loading-text').textContent='تعذر تشغيل اللعبة: '+err.message;if($('load-detail'))$('load-detail').textContent='أعد تحميل الصفحة. إذا استمرت المشكلة، تحقق من اتصال الإنترنت.';if($('load-remaining'))$('load-remaining').textContent='—'});";
if (!main.includes(oldCatch)) throw new Error('Boot error handler not found');
main = main.replace(oldCatch, newCatch);
write('src/main.js', main);
let html = read('index.html');
const oldLoading = '<div id="loading" class="overlay"><div class="loader-mark">🧠</div><h1>STEAL A BRAINROT</h1><p id="loading-text">تحميل العالم ثلاثي الأبعاد…</p><div class="load-track"><i id="load-progress"></i></div></div>';
const newLoading = '<div id="loading" class="overlay"><div class="loader-mark">🧠</div><h1>STEAL A BRAINROT</h1><p id="loading-text">تحميل العالم ثلاثي الأبعاد…</p><div class="load-track"><i id="load-progress"></i></div><div class="load-stats" aria-live="polite"><div class="load-stat"><span>الوقت المنقضي</span><b id="load-elapsed" dir="ltr">00:00:00</b></div><div class="load-stat"><span>المتبقي تقريبًا</span><b id="load-remaining" dir="ltr">جارٍ حسابه…</b></div><div class="load-stat"><span>سرعة التنزيل</span><b id="load-speed">جارٍ القياس…</b></div></div><p id="load-detail" class="load-detail">جارٍ قياس سرعة اتصالك…</p></div>';
if (!html.includes(oldLoading)) throw new Error('Loading screen HTML not found');
html = html.replace(oldLoading, newLoading);
write('index.html', html);
const css = [
".load-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(360px,84vw);margin-top:16px}",
".load-stat{display:flex;flex-direction:column;gap:3px;min-width:0;padding:8px 5px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:rgba(255,255,255,.045)}",
".load-stat span{font-size:11px;color:var(--muted)}",
".load-stat b{font:600 12px/1.5 system-ui,sans-serif;color:#f6f1df;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".load-detail{max-width:84vw;margin:10px 0 0;font-size:11px!important;color:var(--muted)!important}",
"@media(max-width:380px){.load-stats{gap:5px}.load-stat{padding:7px 3px}.load-stat b{font-size:10px}.load-stat span{font-size:10px}}"
].join('\n');
write('src/style.css', read('src/style.css') + '\n' + css);
NODE
npm install --no-audit --no-fund
# Apply the verified gameplay/world patch against a pinned source revision.
PATCH_REVISION="45277bb31f946e3513236e355f96273b42d4b574"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${PATCH_REVISION}/patch-game.mjs" -o /tmp/brainrot-patch-game.mjs
node /tmp/brainrot-patch-game.mjs
ROBLOX_PATCH_REVISION="5dd19871b12a789cc98ff5cd312584bf5d6cfd1f"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${ROBLOX_PATCH_REVISION}/patch-roblox.mjs" -o /tmp/brainrot-patch-roblox.mjs
node /tmp/brainrot-patch-roblox.mjs
GROUND_PATCH_REVISION="7b039a8ea0c0350fed0035082ba06be9ac788472"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${GROUND_PATCH_REVISION}/patch-ground-and-bases.mjs" -o /tmp/brainrot-patch-ground.mjs
node /tmp/brainrot-patch-ground.mjs
ORIGINAL_MAP_PATCH_REVISION="a44c6238816109c3e0e812199da0388908ab5787"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${ORIGINAL_MAP_PATCH_REVISION}/patch-original-map-scale.mjs" -o /tmp/brainrot-patch-original-map-scale.mjs
node /tmp/brainrot-patch-original-map-scale.mjs
PLAYER_FLOOR_PATCH_REVISION="4f9eb9e035f78b77082585bd614f59f280a20131"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${PLAYER_FLOOR_PATCH_REVISION}/patch-player-floor-and-original-map.mjs" -o /tmp/brainrot-patch-player-floor.mjs
node /tmp/brainrot-patch-player-floor.mjs
FINAL_WORLD_PATCH_REVISION="994ceda05895c5f50ccd973e854f86be4ff1bf31"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${FINAL_WORLD_PATCH_REVISION}/patch-transparent-labels-remove-bases-ground-y2.mjs" -o /tmp/brainrot-patch-final-world.mjs
node /tmp/brainrot-patch-final-world.mjs
RESTORE_MAP_PATCH_REVISION="8fe2785d8b8694fcba5778f06678ba3f1624e010"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${RESTORE_MAP_PATCH_REVISION}/patch-restore-original-map-and-fullbody-collision.mjs" -o /tmp/brainrot-patch-restore-map.mjs
node /tmp/brainrot-patch-restore-map.mjs
# Apply the focused grounding fix: walk on the imported FBX surface only.
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/5d81d015db7fb6ef5e8ec5d0d627d3fa3030d716/patch-original-fbx-grounding.mjs" -o /tmp/brainrot-patch-original-fbx-grounding.mjs
node /tmp/brainrot-patch-original-fbx-grounding.mjs
# Keep every Brainrot model resting on the same imported FBX surface as the player.
BRAINROT_SURFACE_PATCH_REVISION="3ec2c9150f1125d2c92c63d10ebd14b9927e57f2"
curl -fsSL --retry 3 "https://raw.githubusercontent.com/7rrb5/brainrot-heist-online/${BRAINROT_SURFACE_PATCH_REVISION}/patch-brainrot-surface-grounding.mjs" -o /tmp/brainrot-patch-brainrot-surface-grounding.mjs
node /tmp/brainrot-patch-brainrot-surface-grounding.mjs

# Apply textured grass to the replacement plane; preserve all original house and wall meshes.
# Keep this patch after the pinned world-grounding scripts so it wins at build time.
node --input-type=module <<'GRASS_PATCH'
import fs from 'node:fs';
const file='src/main.js';
let main=fs.readFileSync(file,'utf8');
const target='  replacementGrassFloor=new THREE.Mesh(\\n';
if(!main.includes(target)) throw new Error('Replacement grass floor block missing');
const lines=[
"  const grassCanvas=document.createElement('canvas');grassCanvas.width=grassCanvas.height=512;",
"  const grassCtx=grassCanvas.getContext('2d');grassCtx.fillStyle='#438b32';grassCtx.fillRect(0,0,512,512);",
"  let grassSeed=9137;const grassRand=()=>{grassSeed=(grassSeed*1664525+1013904223)>>>0;return grassSeed/4294967296};",
"  for(let i=0;i<32000;i++){const x=grassRand()*512,y=grassRand()*512,g=72+Math.floor(grassRand()*88),r=30+Math.floor(grassRand()*42),b=18+Math.floor(grassRand()*28);grassCtx.fillStyle='rgba('+r+','+g+','+b+',0.42)';grassCtx.fillRect(x,y,1+grassRand()*2,1+grassRand()*3)}",
"  for(let i=0;i<1500;i++){const x=grassRand()*512,y=grassRand()*512;grassCtx.strokeStyle=grassRand()>.5?'rgba(175,210,105,.42)':'rgba(24,60,18,.42)';grassCtx.lineWidth=1;grassCtx.beginPath();grassCtx.moveTo(x,y);grassCtx.lineTo(x+(grassRand()-.5)*5,y-2-grassRand()*7);grassCtx.stroke()}",
"  const grassTexture=new THREE.CanvasTexture(grassCanvas);grassTexture.colorSpace=THREE.SRGBColorSpace;grassTexture.wrapS=grassTexture.wrapT=THREE.RepeatWrapping;grassTexture.repeat.set(Math.max(2,scaledSize.x/8),Math.max(2,scaledSize.z/8));grassTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());"
].join('\n')+'\n';
main=main.replace(target,lines+target);
const oldMat='new THREE.MeshStandardMaterial({color:0x4f9844,roughness:.96,metalness:0})';
if(!main.includes(oldMat)) throw new Error('Original plain grass material missing');
main=main.replace(oldMat,'new THREE.MeshStandardMaterial({map:grassTexture,color:0xffffff,roughness:.98,metalness:0})');
if(!main.includes('replacementGrassFloor.position.set(0,2.245,0)')) throw new Error('Grass floor height marker missing');
main=main.replace('replacementGrassFloor.position.set(0,2.245,0)','replacementGrassFloor.position.set(0,2.30,0)');
fs.writeFileSync(file,main);
console.log('Textured grass surface applied above the old floor.');
GRASS_PATCH
