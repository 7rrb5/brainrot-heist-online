import fs from 'node:fs';
const path='src/main.js';
let main=fs.readFileSync(path,'utf8');
function replaceBlock(source,start,end,replacement,label){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 if(a<0||b<0)throw new Error('Missing '+label);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
function replaceOnce(source,from,to,label){
 if(!source.includes(from))throw new Error('Missing '+label);
 return source.replace(from,to);
}
main=replaceOnce(main,'let collisionBoxes=[];','let collisionBoxes=[];\nlet lastProtectedToast=0;\nconst sharedGeometryCache=new Map();\nconst sharedMaterialCache=new Map();\nfunction sharedBoxGeometry(w,h,d){const k="box:"+w+":"+h+":"+d;if(!sharedGeometryCache.has(k))sharedGeometryCache.set(k,new THREE.BoxGeometry(w,h,d));return sharedGeometryCache.get(k)}\nfunction sharedCylinderGeometry(rt,rb,h,segments=16){const k="cylinder:"+rt+":"+rb+":"+h+":"+segments;if(!sharedGeometryCache.has(k))sharedGeometryCache.set(k,new THREE.CylinderGeometry(rt,rb,h,segments));return sharedGeometryCache.get(k)}\nfunction sharedTorusGeometry(r,tube,radial=8,tubular=24){const k="torus:"+r+":"+tube+":"+radial+":"+tubular;if(!sharedGeometryCache.has(k))sharedGeometryCache.set(k,new THREE.TorusGeometry(r,tube,radial,tubular));return sharedGeometryCache.get(k)}\nfunction sharedMaterial(color,roughness=.8,metalness=0){const k=color+":"+roughness+":"+metalness;if(!sharedMaterialCache.has(k))sharedMaterialCache.set(k,new THREE.MeshStandardMaterial({color,roughness,metalness}));return sharedMaterialCache.get(k)}','shared caches');

const groundBlock=[
"function buildGround(){",
" const grass=new THREE.MeshStandardMaterial({color:0x62b957,roughness:1,metalness:0});",
" const floor=new THREE.Mesh(new THREE.PlaneGeometry(192,192),grass);floor.rotation.x=-Math.PI/2;floor.position.y=0;floor.receiveShadow=true;floor.name='UnifiedGreenGrassFloor';floor.renderOrder=-2;scene.add(floor);",
" const edge=new THREE.Mesh(new THREE.CylinderGeometry(87,87,1,64,1,true),new THREE.MeshBasicMaterial({color:0x4c9850,side:THREE.BackSide,transparent:true,opacity:.10}));edge.position.y=.5;scene.add(edge);",
"}"
].join('\n');
main=replaceBlock(main,'function buildGround(){','\nasync function loadMap()',groundBlock,'buildGround');

const mapBlock=[
"async function loadMap(){",
" const tracked=trackLoadAsset(LOAD_ASSET_BYTES.map);",
" try{",
"  const loader=new FBXLoader();loader.setResourcePath('/assets/map/textures/');",
"  const fbx=await loadWithTimeout(loader,'/assets/map/source/Steal a Brainrot Map.fbx',tracked.onProgress,60000,'الخريطة ثلاثية الأبعاد');tracked.complete();",
"  fbx.traverse(o=>{if(o.isMesh&&o.material){const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=Math.min(2,renderer.capabilities.getMaxAnisotropy())}m.side=THREE.DoubleSide})}});",
"  const rawBounds=new THREE.Box3().setFromObject(fbx);const rawSize=rawBounds.getSize(new THREE.Vector3());",
"  const max=Math.max(rawSize.x,rawSize.y,rawSize.z)||1;const normalization=max>260?260/max:max<80?150/max:1;const finalScale=normalization*.6;",
"  fbx.scale.setScalar(finalScale);fbx.updateMatrixWorld(true);",
"  const scaledBounds=new THREE.Box3().setFromObject(fbx);const scaledSize=scaledBounds.getSize(new THREE.Vector3());",
"  const floorThresholdX=scaledSize.x*.34,floorThresholdZ=scaledSize.z*.34,lowest=scaledBounds.min.y;",
"  fbx.traverse(o=>{",
"   if(!o.isMesh)return;",
"   const bounds=new THREE.Box3().setFromObject(o);if(bounds.isEmpty())return;",
"   const size=bounds.getSize(new THREE.Vector3());",
"   const flat=size.y<Math.max(.16,scaledSize.y*.012);",
"   const broad=size.x>floorThresholdX&&size.z>floorThresholdZ;",
"   const atBottom=bounds.min.y<=lowest+Math.max(.22,scaledSize.y*.018);",
"   const mats=Array.isArray(o.material)?o.material:[o.material];",
"   const colored=mats.filter(m=>m?.color);const luminance=colored.reduce((sum,m)=>sum+(m.color.r*.2126+m.color.g*.7152+m.color.b*.0722),0)/Math.max(1,colored.length);",
"   const looksLikeFloor=/floor|ground|baseplate|black/i.test(o.name||'')||(colored.length>0&&luminance<.20);",
"   if(flat&&broad&&atBottom){o.visible=false;o.userData.replacedByGrassFloor=true;return}",
"   o.castShadow=false;o.receiveShadow=true;o.frustumCulled=true;",
"  });",
"  fbx.position.x-=scaledBounds.getCenter(new THREE.Vector3()).x;",
"  fbx.position.z-=scaledBounds.getCenter(new THREE.Vector3()).z;",
"  fbx.position.y-=scaledBounds.min.y;",
"  fbx.updateMatrixWorld(true);scene.add(fbx);worldMap=fbx;worldMapBounds=new THREE.Box3().setFromObject(fbx);",
"  refreshWorldElevations();toast('تم تحميل الخريطة فوق الأرضية العشبية');",
" }catch(err){tracked.skip();console.error('Map load failed',err);worldMap=null;worldMapBounds=null;toast('تعذر تحميل FBX — تم تشغيل أرضية عشبية بديلة');buildFallbackMap();refreshWorldElevations()}",
"}"
].join('\n');
main=replaceBlock(main,'async function loadMap(){','\nfunction buildFallbackMap()',mapBlock,'loadMap');

const floorCollisionBlock=[
"function buildFallbackMap(){",
" /* Unified grass plane is the only ground surface in fallback mode. */",
"}",
"function getGroundHeight(){return 0}",
"function refreshWorldElevations(){",
" for(const base of bases){base.group.position.y=0;base.group.updateMatrixWorld(true)}",
" if(centerBelt){centerBelt.position.y=0;centerBelt.updateMatrixWorld(true)}",
" if(player){player.position.y=0;player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true}",
" rebuildCollisionBoxes();",
"}",
"function rebuildCollisionBoxes(){",
" collisionBoxes.length=0;",
" for(const base of bases){",
"  base.group.updateMatrixWorld(true);",
"  base.group.traverse(o=>{if(o.isMesh&&o.userData.solid){const box=new THREE.Box3().setFromObject(o);if(!box.isEmpty())collisionBoxes.push({box,mesh:o,base,gate:false})}});",
"  const gateBox=new THREE.Box3().setFromObject(base.gate);if(!gateBox.isEmpty())collisionBoxes.push({box:gateBox,mesh:base.gate,base,gate:true});",
" }",
"}",
"function collidesWithBase(x,z){",
" const radius=.52,bottom=player.position.y+.04,top=player.position.y+3.25;",
" for(const item of collisionBoxes){",
"  if(item.gate&&(!item.base.gate.visible||item.base.isMine))continue;",
"  const b=item.box;if(top<=b.min.y||bottom>=b.max.y)continue;",
"  if(x+radius>b.min.x&&x-radius<b.max.x&&z+radius>b.min.z&&z-radius<b.max.z){",
"   if(item.gate&&performance.now()-lastProtectedToast>1400){lastProtectedToast=performance.now();toast('القاعدة محمية!')}",
"   return true;",
"  }",
" }",
" return false;",
"}",
"function jumpPlayer(){if(!player||!player.isGrounded||!player.userData.isGrounded)return;player.userData.jumpV=player.userData.gravityUntil>performance.now()?12.5:9.2;player.userData.isGrounded=false;player.isGrounded=false}",
"function animateConveyor(dt){if(!centerBelt?.userData?.arrows)return;for(const a of centerBelt.userData.arrows){a.position.z+=dt*5.2*worldSpeed;if(a.position.z>34)a.position.z=-46}}"
].join('\n');
main=replaceBlock(main,'function buildFallbackMap(){','\nasync function loadCatalog()',floorCollisionBlock,'ground collision and grounding');

const basesBlock=[
"function buildBases(){",
" const colors=[0x63c8b0,0x63a5d8,0xe6a35d,0xb58be4,0xd77d82,0x92bd63,0x64a4a6,0xd1b75e];",
" const padMat=sharedMaterial(0x3b4d43,.86,0);",
" const wallGe=sharedBoxGeometry(21,8,1),sideGe=sharedBoxGeometry(1,8,20),padGe=sharedBoxGeometry(24,.6,22);",
" const pedestalGe=sharedCylinderGeometry(1.15,1.35,.55,16),ringGe=sharedTorusGeometry(1.25,.07,8,24);",
" for(let i=0;i<8;i++){",
"  const angle=(Math.PI*2*i/8)-Math.PI/2;const rawX=Math.cos(angle)*66,rawZ=Math.sin(angle)*66;const x=rawX*.6,z=rawZ*.6;",
"  basePositions.push(new THREE.Vector3(x,0,z));",
"  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-angle-Math.PI/2;g.scale.setScalar(.6);",
"  const wallMat=new THREE.MeshStandardMaterial({color:colors[i],roughness:.74,metalness:.02});",
"  const pad=new THREE.Mesh(padGe,padMat);pad.position.y=.25;pad.receiveShadow=true;g.add(pad);",
"  const back=new THREE.Mesh(wallGe,wallMat);back.position.set(0,4,-9.5);back.userData.solid=true;back.castShadow=true;g.add(back);",
"  const side1=new THREE.Mesh(sideGe,wallMat);side1.position.set(-10,4,0);side1.userData.solid=true;side1.castShadow=true;g.add(side1);",
"  const side2=new THREE.Mesh(sideGe,wallMat);side2.position.set(10,4,0);side2.userData.solid=true;side2.castShadow=true;g.add(side2);",
"  const gateMat=new THREE.MeshBasicMaterial({color:0x58ffe0,transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide});",
"  const gate=new THREE.Mesh(sharedBoxGeometry(18,5,.18),gateMat);gate.position.set(0,2.7,10);gate.name='laser-gate';gate.userData.gateBarrier=true;g.add(gate);",
"  const name=makeTextSprite(i===save.base?'قاعدتك':'قاعدة '+(i+1),colors[i]);name.position.set(0,10,0);g.add(name);",
"  const timerSprite=makeTextSprite('OPEN',0x55f6d5);timerSprite.position.set(0,6.1,10.2);timerSprite.scale.set(5,1.3,1);g.add(timerSprite);",
"  const collect=makePad(0xffd45d,'COLLECT');collect.position.set(-5,.7,5);g.add(collect);",
"  const rebirth=makePad(0x9e8bff,'REBIRTH');rebirth.position.set(5,.7,5);g.add(rebirth);",
"  const slots=[];",
"  for(let s=0;s<8;s++){",
"   const px=-7+(s%4)*4.7,pz=-5+Math.floor(s/4)*4.4;",
"   const ped=new THREE.Mesh(pedestalGe,sharedMaterial(0x667d72,.35,.35));ped.position.set(px,.85,pz);g.add(ped);",
"   const ring=new THREE.Mesh(ringGe,new THREE.MeshBasicMaterial({color:colors[i]}));ring.rotation.x=-Math.PI/2;ring.position.set(px,1.15,pz);g.add(ring);",
"   slots.push({position:new THREE.Vector3(px,1.2,pz),group:null,brainrot:null});",
"  }",
"  scene.add(g);bases.push({id:i,group:g,gate,slots,shieldUntil:0,timerSprite,color:colors[i],owner:i===save.base?save.name:'Player '+(i+1),isMine:i===save.base,collect,rebirth});",
" }",
"}"
].join('\n');
main=replaceBlock(main,'function buildBases(){','\nfunction seedNpcBases',basesBlock,'original bases and ownership');

const beltBlock=[
"function buildConveyor(){",
" centerBelt=new THREE.Group();centerBelt.name='Central Conveyor';centerBelt.userData.arrows=[];centerBelt.scale.set(.6,1,.6);",
" const support=new THREE.Mesh(sharedBoxGeometry(16,.55,82),sharedMaterial(0x1b302e,.55,.22));support.position.set(0,.38,-7);support.receiveShadow=true;centerBelt.add(support);",
" const deck=new THREE.Mesh(sharedBoxGeometry(13.8,.13,80),new THREE.MeshStandardMaterial({color:0x4e9c65,roughness:.42,metalness:.12,emissive:0x164b35,emissiveIntensity:.25}));deck.position.set(0,.7,-7);deck.receiveShadow=true;centerBelt.add(deck);",
" for(const x of [-7.65,7.65]){const rail=new THREE.Mesh(sharedBoxGeometry(.42,.9,82),new THREE.MeshStandardMaterial({color:0x7cebd0,metalness:.25,roughness:.35,emissive:0x25bfa0,emissiveIntensity:.45}));rail.position.set(x,.9,-7);centerBelt.add(rail)}",
" for(const x of [-6.5,6.5]){const light=new THREE.PointLight(0x3fffd0,2,18,2);light.position.set(x,1.2,-7);centerBelt.add(light)}",
" for(let z=-43;z<=29;z+=8){const arrow=new THREE.Group();arrow.position.set(0,.78,z);const m=new THREE.MeshBasicMaterial({color:0xb5ffe8});const stem=new THREE.Mesh(sharedBoxGeometry(.18,.045,1.05),m);arrow.add(stem);const w1=new THREE.Mesh(sharedBoxGeometry(.18,.045,.72),m);w1.position.set(-.22,0,.28);w1.rotation.y=-Math.PI/4;arrow.add(w1);const w2=new THREE.Mesh(sharedBoxGeometry(.18,.045,.72),m);w2.position.set(.22,0,.28);w2.rotation.y=Math.PI/4;arrow.add(w2);centerBelt.userData.arrows.push(arrow);centerBelt.add(arrow)}",
" const glow=new THREE.Mesh(sharedTorusGeometry(7.4,.16,8,48),new THREE.MeshBasicMaterial({color:0xffd45b}));glow.rotation.x=-Math.PI/2;glow.position.set(0,.76,-48);centerBelt.add(glow);",
" scene.add(centerBelt);",
"}"
].join('\n');
main=replaceBlock(main,'function buildConveyor(){','\nfunction buildPlayer',beltBlock,'central conveyor');

main=replaceOnce(main,
"const x=(Math.random()-.5)*5.8,z=-45+Math.random()*4;",
"const x=(Math.random()-.5)*3.48,z=-27+Math.random()*2.4;",
"scaled brainrot spawn");
main=replaceOnce(main,
"const beltY=centerBelt?centerBelt.position.y+.405:getGroundHeight(x,z)+.34;",
"const beltY=.8;",
"brainrot spawn height");
main=replaceOnce(main,
"if(radius>126){const f=126/radius;player.position.x*=f;player.position.z*=f}",
"if(radius>75.6){const f=75.6/radius;player.position.x*=f;player.position.z*=f}",
"scaled map boundary");
main=replaceOnce(main,
"const floorY=getGroundHeight(player.position.x,player.position.z);if(keys.space&&u.isGrounded){jumpPlayer();keys.space=false}",
"const floorY=0;if(keys.space&&u.isGrounded){jumpPlayer();keys.space=false}",
"fixed ground y");
main=replaceOnce(main,
"if(u.isGrounded){player.position.y=floorY;u.jumpV=0}else{u.jumpV+=u.gravity*dt;player.position.y+=u.jumpV*dt;if(player.position.y<=floorY){player.position.y=floorY;u.jumpV=0;u.isGrounded=true}}",
"if(u.isGrounded){player.position.y=0;u.jumpV=0}else{u.jumpV+=u.gravity*dt;player.position.y+=u.jumpV*dt;if(player.position.y<=0){player.position.y=0;u.jumpV=0;u.isGrounded=true}}player.isGrounded=u.isGrounded;",
"player fixed grounded physics");
main=replaceOnce(main,
"carrying.brainrot.group.position.set(player.position.x,player.position.y+3.22,player.position.z)",
"carrying.brainrot.group.position.set(player.position.x,player.position.y+3.35,player.position.z)",
"carried brainrot height");
main=replaceOnce(main,
"b.group.position.copy(player.position).add(new THREE.Vector3(0,4,0));",
"b.group.position.copy(player.position).add(new THREE.Vector3(0,3.35,0));",
"initial carried brainrot height");
main=replaceOnce(main,
"renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7));",
"renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));",
"pixel ratio init");
main=replaceOnce(main,
"renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7))",
"renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))",
"pixel ratio resize");
main=replaceOnce(main,"sun.shadow.mapSize.set(2048,2048);","sun.shadow.mapSize.set(1024,1024);","shadow resolution");
main=replaceOnce(main,
"player.position.set(0,0,7);scene.add(player);updateHeldTool();",
"player.position.set(0,0,7);player.isGrounded=true;scene.add(player);updateHeldTool();",
"player initial grounded state");
main=replaceOnce(main,'if(b.group.position.z>33){scene.remove(b.group);b.source=\'gone\'}','if(b.group.position.z>20.4){scene.remove(b.group);b.source=\'gone\'}','scaled conveyor endpoint');
main=replaceOnce(main,'mesh(box(.62,.25,.78,.07),shoe,0,-.93,.105,pivot);','mesh(box(.62,.25,.78,.07),shoe,0,-.78,.105,pivot);','player shoe height');
main=replaceOnce(main,'brainrot.group.position.y+=.4;brainrot.restY=brainrot.group.position.y;','brainrot.group.position.y+=.08;brainrot.restY=brainrot.group.position.y;','scaled pedestal brainrot height');
main=replaceOnce(main,'save.owned.push({name:b.name,rarity:b.rarity,income:b.income});persist();updateIncome();return true}','save.owned.push({name:b.name,rarity:b.rarity,income:b.income});persist();updateIncome();updateHUD();return true}','refresh cash HUD after purchase');
main=replaceOnce(main,'save.cash+=save.bank;toast(\'جمعت $\'+fmt(save.bank));save.bank=0;persist()}','save.cash+=save.bank;toast(\'جمعت $\'+fmt(save.bank));save.bank=0;persist();updateHUD()}','refresh cash HUD after collection');
fs.writeFileSync(path,main);
console.log('Applied level grass floor, 60% map and original bases, ownership-aware laser gates, fixed y=0 player/y=.8 Brainrots, shared collision geometry and mobile performance options.');
