import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function replaceBlock(source,start,end,replacement,label){const a=source.indexOf(start),b=source.indexOf(end,a+start.length);if(a<0||b<0)throw new Error('Missing '+label);return source.slice(0,a)+replacement+'\n'+source.slice(b)}
let main=read('src/main.js'),html=read('index.html'),css=read('src/style.css');
main=main.replace('let player,playerMesh,playerShadow,heldTool,worldMap,centerBelt,spawnGroup;','let player,playerMesh,playerShadow,heldTool,worldMap,centerBelt,spawnGroup,playerRig=null,worldMapBounds=null;\nlet collisionBoxes=[];');
if(!main.includes('collisionBoxes=[]'))throw new Error('world state injection failed');

main=replaceBlock(main,'function initRenderer(){','\nfunction buildLighting',[
"function initRenderer(){",
" scene=new THREE.Scene();scene.background=new THREE.Color(0xa8d6d0);scene.fog=new THREE.Fog(0xa8d6d0,110,880);",
" camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,900);camera.position.set(0,18,25);",
" renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:innerWidth>700,powerPreference:'high-performance'});",
" renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;",
" renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;",
" clock=new THREE.Clock();raycaster=new THREE.Raycaster();",
" addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7))});",
"}"
].join('\n'),'initRenderer');

main=replaceBlock(main,'function buildLighting(){','\nfunction buildGround',[
"function buildLighting(){",
" scene.add(new THREE.HemisphereLight(0xf0fff8,0x74856f,2.35));",
" const sun=new THREE.DirectionalLight(0xfff3d8,2.25);sun.position.set(-45,90,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-145;sun.shadow.camera.right=145;sun.shadow.camera.top=145;sun.shadow.camera.bottom=-145;sun.shadow.bias=-.00018;sun.shadow.radius=5;scene.add(sun);",
" const fill=new THREE.DirectionalLight(0xa9dfff,.85);fill.position.set(45,36,-55);scene.add(fill);scene.add(new THREE.AmbientLight(0xffffff,.25));",
"}"
].join('\n'),'buildLighting');

const newBases=[
"function buildBases(){",
" const colors=[0xf05c65,0x398bff,0x36c987,0xffc94d,0x9a6cff,0xff8b43,0x22c7bc,0xe66bbd];",
" for(let i=0;i<8;i++){",
"  const angle=(Math.PI*2*i/8)-Math.PI/2;const x=Math.cos(angle)*66,z=Math.sin(angle)*66;basePositions.push(new THREE.Vector3(x,0,z));",
"  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-angle-Math.PI/2;",
"  const wallMat=new THREE.MeshStandardMaterial({color:colors[i],roughness:.62,metalness:.08,emissive:colors[i],emissiveIntensity:.07});",
"  const pad=new THREE.Mesh(new THREE.BoxGeometry(24,.6,22),mat(0x4b6658));pad.position.y=.25;pad.receiveShadow=true;g.add(pad);",
"  const back=new THREE.Mesh(new THREE.BoxGeometry(21,8,1),wallMat);back.position.set(0,4,-9.5);back.name='wall-back';back.userData.solid=true;back.castShadow=true;g.add(back);",
"  const side1=new THREE.Mesh(new THREE.BoxGeometry(1,8,20),wallMat.clone());side1.position.set(-10,4,0);side1.name='wall-left';side1.userData.solid=true;side1.castShadow=true;g.add(side1);",
"  const side2=new THREE.Mesh(new THREE.BoxGeometry(1,8,20),wallMat.clone());side2.position.set(10,4,0);side2.name='wall-right';side2.userData.solid=true;side2.castShadow=true;g.add(side2);",
"  const roofMat=new THREE.MeshPhysicalMaterial({color:colors[i],transparent:true,opacity:.16,roughness:.12,metalness:.12,transmission:.25,side:THREE.DoubleSide,depthWrite:false});",
"  const roof=new THREE.Mesh(new THREE.BoxGeometry(21,.18,19),roofMat);roof.position.set(0,8.15,-.2);roof.name='glass-open-roof';g.add(roof);",
"  const roofTrim=new THREE.Mesh(new THREE.BoxGeometry(22,.2,21),new THREE.MeshStandardMaterial({color:colors[i],emissive:colors[i],emissiveIntensity:.35,metalness:.25,roughness:.35}));roofTrim.position.set(0,8.3,-.2);roofTrim.scale.set(1,.3,1);g.add(roofTrim);",
"  const gate=new THREE.Mesh(new THREE.BoxGeometry(18,5,.18),new THREE.MeshBasicMaterial({color:colors[i],transparent:true,opacity:.25,depthWrite:false}));gate.position.set(0,2.7,10);gate.name='shield-gate';gate.userData.solidWhenVisible=true;g.add(gate);",
"  const gateFrame=new THREE.Mesh(new THREE.BoxGeometry(18,.4,.6),new THREE.MeshStandardMaterial({color:0xeafff2,metalness:.3,roughness:.28,emissive:colors[i],emissiveIntensity:.18}));gateFrame.position.set(0,5.2,10);g.add(gateFrame);",
"  const name=makeTextSprite(i===save.base?'قاعدتك':'قاعدة '+(i+1),colors[i]);name.position.set(0,10,0);g.add(name);const timerSprite=makeTextSprite('60s',0x55f6d5);timerSprite.position.set(0,6.1,10.2);timerSprite.scale.set(5,1.3,1);g.add(timerSprite);",
"  const collect=makePad(0xffd45d,'COLLECT');collect.position.set(-5,.7,5);g.add(collect);const rebirth=makePad(0x9e8bff,'REBIRTH');rebirth.position.set(5,.7,5);g.add(rebirth);",
"  const slots=[];for(let s=0;s<8;s++){const px=-7+(s%4)*4.7,pz=-5+Math.floor(s/4)*4.4;const ped=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.35,.55,16),mat(0x718e7e,.38,.25));ped.position.set(px,.85,pz);g.add(ped);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.07,8,24),new THREE.MeshBasicMaterial({color:colors[i],transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;ring.position.set(px,1.15,pz);g.add(ring);slots.push({position:new THREE.Vector3(px,1.2,pz),group:null,brainrot:null})}",
"  const inside=new THREE.PointLight(colors[i],13,24,2);inside.position.set(0,6,-1);g.add(inside);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.35,12,8),new THREE.MeshBasicMaterial({color:0xfff2be}));lamp.position.set(0,7.3,-1);g.add(lamp);",
"  g.scale.setScalar(.6);scene.add(g);bases.push({id:i,group:g,gate,slots,shieldUntil:0,timerSprite,color:colors[i],owner:i===save.base?save.name:'Player '+(i+1),isMine:i===save.base,collect,rebirth});",
" }",
"}"
].join('\n');
main=replaceBlock(main,'function buildBases(){','\nfunction seedNpcBases',newBases,'buildBases');

const newConveyor=[
"function buildConveyor(){",
" centerBelt=new THREE.Group();centerBelt.name='Central Conveyor';centerBelt.userData.arrows=[];",
" const support=new THREE.Mesh(new THREE.BoxGeometry(16,.55,82),mat(0x1b302e,.55,.22));support.position.set(0,-.04,-7);support.receiveShadow=true;centerBelt.add(support);",
" const deck=new THREE.Mesh(new THREE.BoxGeometry(13.8,.13,80),new THREE.MeshStandardMaterial({color:0x395c50,roughness:.32,metalness:.28,emissive:0x164b43,emissiveIntensity:.35}));deck.position.set(0,.30,-7);deck.receiveShadow=true;centerBelt.add(deck);",
" for(const x of [-7.65,7.65]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.42,.9,82),new THREE.MeshStandardMaterial({color:0x7cebd0,metalness:.35,roughness:.25,emissive:0x25bfa0,emissiveIntensity:.6}));rail.position.set(x,.48,-7);centerBelt.add(rail)}",
" for(const x of [-6.5,6.5]){const light=new THREE.PointLight(0x3fffd0,3,18,2);light.position.set(x,.85,-7);centerBelt.add(light)}",
" for(let z=-43;z<=29;z+=8){const arrow=new THREE.Group();arrow.position.set(0,.38,z);const m=new THREE.MeshBasicMaterial({color:0x9affdf});const stem=new THREE.Mesh(new THREE.BoxGeometry(.18,.045,1.05),m);arrow.add(stem);const w1=new THREE.Mesh(new THREE.BoxGeometry(.18,.045,.72),m);w1.position.set(-.22,0,.28);w1.rotation.y=-Math.PI/4;arrow.add(w1);const w2=new THREE.Mesh(new THREE.BoxGeometry(.18,.045,.72),m);w2.position.set(.22,0,.28);w2.rotation.y=Math.PI/4;arrow.add(w2);centerBelt.userData.arrows.push(arrow);centerBelt.add(arrow)}",
" const glow=new THREE.Mesh(new THREE.TorusGeometry(7.4,.16,8,48),new THREE.MeshBasicMaterial({color:0xffd45b}));glow.rotation.x=Math.PI/2;glow.position.set(0,.42,-48);centerBelt.add(glow);scene.add(centerBelt);",
"}"
].join('\n');
main=replaceBlock(main,'function buildConveyor(){','\nfunction buildPlayer',newConveyor,'buildConveyor');

const newPlayer=[
"function buildPlayer(){",
" player=new THREE.Group();player.name='Player';player.userData={jumpV:0,isGrounded:true,gravity:-25,speedUntil:0,gravityUntil:0,cloakUntil:0,stunnedUntil:0,swingUntil:0,walkPhase:0,motionSpeed:0};",
" playerMesh=new THREE.Group();playerMesh.name='PlayerRigRoot';const skin=mat(0xe9b98e,.72),shirt=mat(0x35bca3,.72),pants=mat(0x344a77,.8),shoe=mat(0x20272b,.7);",
" const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.57,.92,5,10),shirt);torso.position.y=1.38;torso.castShadow=true;playerMesh.add(torso);",
" const neck=new THREE.Mesh(new THREE.CylinderGeometry(.18,.2,.24,12),skin);neck.position.y=2.02;playerMesh.add(neck);const head=new THREE.Mesh(new THREE.SphereGeometry(.44,20,16),skin);head.position.y=2.38;head.castShadow=true;playerMesh.add(head);",
" const hair=new THREE.Mesh(new THREE.SphereGeometry(.46,16,10,0,Math.PI*2,0,Math.PI*.56),mat(0x30251f));hair.position.set(0,2.54,-.02);playerMesh.add(hair);",
" const eyeMat=new THREE.MeshBasicMaterial({color:0x17201e});for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8),eyeMat);eye.position.set(side*.16,2.43,.39);playerMesh.add(eye);const brow=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,.045),mat(0x423128));brow.position.set(side*.16,2.53,.39);playerMesh.add(brow)}const mouth=new THREE.Mesh(new THREE.BoxGeometry(.18,.045,.035),mat(0x8d4840));mouth.position.set(0,2.25,.415);playerMesh.add(mouth);",
" function makeArm(side){const pivot=new THREE.Group();pivot.position.set(side*.72,1.9,0);const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.58,4,8),shirt);upper.position.y=-.34;upper.castShadow=true;pivot.add(upper);const elbow=new THREE.Group();elbow.position.y=-.68;const fore=new THREE.Mesh(new THREE.CapsuleGeometry(.145,.52,4,8),skin);fore.position.y=-.28;fore.castShadow=true;elbow.add(fore);const hand=new THREE.Group();hand.position.y=-.56;hand.add(new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),skin));elbow.add(hand);pivot.add(elbow);playerMesh.add(pivot);return {pivot,elbow,hand}}",
" function makeLeg(side){const hip=new THREE.Group();hip.position.set(side*.27,.88,0);const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.52,4,8),pants);upper.position.y=-.29;upper.castShadow=true;hip.add(upper);const knee=new THREE.Group();knee.position.y=-.57;const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.5,4,8),pants);lower.position.y=-.26;lower.castShadow=true;knee.add(lower);const foot=new THREE.Mesh(new THREE.BoxGeometry(.43,.2,.62),shoe);foot.position.set(0,-.56,.14);foot.castShadow=true;knee.add(foot);hip.add(knee);playerMesh.add(hip);return {hip,knee}}",
" const leftArm=makeArm(-1),rightArm=makeArm(1),leftLeg=makeLeg(-1),rightLeg=makeLeg(1);player.add(playerMesh);",
" playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.78,24),new THREE.MeshBasicMaterial({color:0x07100e,transparent:true,opacity:.25,depthWrite:false}));playerShadow.rotation.x=-Math.PI/2;playerShadow.position.y=.025;player.add(playerShadow);",
" playerRig={torso,head,leftArm,rightArm,leftLeg,rightLeg,toolId:null,tool:null};player.position.set(0,0,7);scene.add(player);updateHeldTool();",
"}",
"function updateHeldTool(){",
" if(!playerRig||!save)return;const id=save.equipped||'basic-bat';if(playerRig.toolId===id)return;if(playerRig.tool&&playerRig.tool.parent)playerRig.tool.parent.remove(playerRig.tool);const tool=new THREE.Group();",
" if(id==='basic-bat'||id==='tung-bat'){const handle=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.42,10),mat(0x65452b));handle.position.y=-.16;tool.add(handle);const special=id==='tung-bat';const body=new THREE.Mesh(new THREE.CylinderGeometry(special?.15:.105,special?.09:.16,.78,12),new THREE.MeshStandardMaterial({color:special?0x7b68ff:0xb9824b,metalness:.28,roughness:.4,emissive:special?0x4930aa:0x261407,emissiveIntensity:.35}));body.position.y=.38;tool.add(body)}",
" else if(id==='freeze-gun'||id==='impulse'){const body=new THREE.Mesh(new THREE.BoxGeometry(.22,.62,.28),mat(id==='freeze-gun'?0x72dfff:0xff8c54,.35,.45));body.position.y=.08;tool.add(body);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.35,12),mat(0x263c4d,.3,.6));barrel.rotation.x=Math.PI/2;barrel.position.z=.2;tool.add(barrel)}",
" else{const coil=new THREE.Mesh(new THREE.TorusGeometry(.22,.07,8,20),new THREE.MeshStandardMaterial({color:0x62e8df,emissive:0x1b8c7f,emissiveIntensity:.5}));coil.rotation.x=Math.PI/2;tool.add(coil)}",
" tool.position.set(.02,-.12,.08);tool.rotation.z=-.22;playerRig.rightArm.hand.add(tool);playerRig.tool=tool;playerRig.toolId=id;heldTool=tool;",
"}",
"function updatePlayerAnimation(dt,now){",
" if(!player||!playerRig)return;const u=player.userData,r=playerRig,moving=u.motionSpeed>.08;u.walkPhase+=dt*(moving?10+u.motionSpeed*.45:1.4);const stride=moving?Math.sin(u.walkPhase)*.68:0,jump=!u.isGrounded,carryNow=!!carrying,swing=now<u.swingUntil;",
" r.torso.position.y=1.38+Math.sin(now*.002)*.035;r.torso.rotation.z=moving?Math.sin(u.walkPhase*.5)*.035:0;r.head.rotation.y=Math.sin(now*.0012)*.035;",
" const armL=carryNow?-2.25:(jump?-1.75:-stride*.72),armR=carryNow?-2.25:(jump?-1.75:stride*.72);const swingPose=swing?-1.15*Math.sin(Math.min(1,(u.swingUntil-now)/420*Math.PI)):0;const damp=(v,target)=>THREE.MathUtils.damp(v,target,11,dt);",
" r.leftLeg.hip.rotation.x=damp(r.leftLeg.hip.rotation.x,carryNow?-.1:(jump?.55:stride));r.rightLeg.hip.rotation.x=damp(r.rightLeg.hip.rotation.x,carryNow?-.1:(jump?.55:-stride));",
" r.leftLeg.knee.rotation.x=damp(r.leftLeg.knee.rotation.x,jump?-.7:Math.max(0,-stride)*.45);r.rightLeg.knee.rotation.x=damp(r.rightLeg.knee.rotation.x,jump?-.7:Math.max(0,stride)*.45);",
" r.leftArm.pivot.rotation.x=damp(r.leftArm.pivot.rotation.x,armL);r.rightArm.pivot.rotation.x=damp(r.rightArm.pivot.rotation.x,armR+swingPose);",
" r.leftArm.pivot.rotation.z=damp(r.leftArm.pivot.rotation.z,carryNow?-.1:-.08);r.rightArm.pivot.rotation.z=damp(r.rightArm.pivot.rotation.z,carryNow?.1:.08);",
" r.leftArm.elbow.rotation.x=damp(r.leftArm.elbow.rotation.x,carryNow?-1:(jump?-.45:0));r.rightArm.elbow.rotation.x=damp(r.rightArm.elbow.rotation.x,carryNow?-1:(swing?-.65:0));",
" if(playerShadow)playerShadow.material.opacity=jump?.12:.25;updateHeldTool();",
"}"
].join('\n');
main=replaceBlock(main,'function buildPlayer(){','\nfunction buildBases',newPlayer,'buildPlayer');

const newMap=[
"async function loadMap(){",
" const tracked=trackLoadAsset(LOAD_ASSET_BYTES.map);",
" try{const loader=new FBXLoader();loader.setResourcePath('/assets/map/textures/');",
"  const fbx=await loadWithTimeout(loader,'/assets/map/source/Steal a Brainrot Map.fbx',tracked.onProgress,60000,'الخريطة ثلاثية الأبعاد');tracked.complete();",
"  fbx.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())}m.side=THREE.DoubleSide})}}});",
"  const box=new THREE.Box3().setFromObject(fbx),size=box.getSize(new THREE.Vector3()),max=Math.max(size.x,size.y,size.z),scale=max>260?260/max:max<80?150/max:1;",
"  fbx.scale.setScalar(scale);fbx.updateMatrixWorld(true);const scaledBox=new THREE.Box3().setFromObject(fbx),center=scaledBox.getCenter(new THREE.Vector3());fbx.position.x-=center.x;fbx.position.z-=center.z;fbx.position.y-=scaledBox.min.y;",
"  fbx.traverse(o=>{if(o.isMesh)o.frustumCulled=true});scene.add(fbx);worldMap=fbx;worldMap.updateMatrixWorld(true);worldMapBounds=new THREE.Box3().setFromObject(worldMap);refreshWorldElevations();toast('تم تحميل الخريطة وضبط ارتفاع الأرض');",
" }catch(err){tracked.skip();console.error('Map load failed',err);worldMap=null;worldMapBounds=null;toast('تعذر تحميل FBX — تم تشغيل أرضية بديلة');buildFallbackMap();refreshWorldElevations()}",
"}"
].join('\n');
main=replaceBlock(main,'async function loadMap(){','\nfunction buildFallbackMap',newMap,'loadMap');

const groundHelpers=[
"function getGroundHeight(x,z){",
" if(!worldMap||!worldMapBounds||!raycaster)return -.12;const originY=worldMapBounds.max.y+80;raycaster.set(new THREE.Vector3(x,originY,z),new THREE.Vector3(0,-1,0));const hits=raycaster.intersectObject(worldMap,true);",
" for(const hit of hits){if(!hit.face)continue;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);if(normal.y>.48&&hit.point.y>=worldMapBounds.min.y-.5)return hit.point.y+.045}return -.12;",
"}",
"function refreshWorldElevations(){",
" if(!worldMap)return;for(const base of bases){base.group.position.y=getGroundHeight(base.group.position.x,base.group.position.z);base.group.updateMatrixWorld(true)}",
" if(centerBelt){centerBelt.position.y=getGroundHeight(0,-7);centerBelt.updateMatrixWorld(true)}",
" if(player){player.position.y=getGroundHeight(player.position.x,player.position.z);player.userData.isGrounded=true;player.userData.jumpV=0}rebuildCollisionBoxes();",
"}",
"function rebuildCollisionBoxes(){collisionBoxes=[];for(const base of bases){base.group.updateMatrixWorld(true);base.group.traverse(o=>{if(o.isMesh&&o.userData.solid){const box=new THREE.Box3().setFromObject(o);if(!box.isEmpty())collisionBoxes.push({box,mesh:o})}})}}",
"function collidesWithBase(x,z){",
" const r=.48,bottom=player.position.y+.08,top=player.position.y+2.72;for(const entry of collisionBoxes){const b=entry.box;if(top<=b.min.y||bottom>=b.max.y)continue;if(x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z)return true}",
" for(const base of bases){if(base.gate.visible){const b=new THREE.Box3().setFromObject(base.gate);if(top>b.min.y&&bottom<b.max.y&&x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z)return true}}return false;",
"}",
"function jumpPlayer(){if(!player||!player.userData.isGrounded)return;player.userData.jumpV=player.userData.gravityUntil>performance.now()?12.5:9.2;player.userData.isGrounded=false}",
"function animateConveyor(dt){if(!centerBelt?.userData?.arrows)return;for(const a of centerBelt.userData.arrows){a.position.z+=dt*5.2*worldSpeed;if(a.position.z>34)a.position.z=-46}}"
].join('\n');
const loadCatalogMarker='\nasync function loadCatalog';
if(!main.includes(loadCatalogMarker))throw new Error('loadCatalog marker missing');
main=main.replace(loadCatalogMarker,'\n'+groundHelpers+'\n'+loadCatalogMarker);

const newMovement=[
"function updateMovement(dt,now){",
" if(worldFrozen||!player)return;const u=player.userData,speed=(u.speedUntil>now?13:8)*(carrying?.75:1)*worldSpeed;",
" let forward=(keys.w?1:0)-(keys.s?1:0)-moveTouch.y,right=(keys.d?1:0)-(keys.a?1:0)+moveTouch.x;const len=Math.hypot(forward,right);if(len>1){forward/=len;right/=len}",
" const yaw=camera.userData.yaw||0,dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*right)*speed*dt,dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*right)*speed*dt;if(len>.05)playerMesh.rotation.y=Math.atan2(dx,dz);",
" const nx=player.position.x+dx,nz=player.position.z+dz;if(!collidesWithBase(nx,player.position.z))player.position.x=nx;if(!collidesWithBase(player.position.x,nz))player.position.z=nz;",
" const radius=Math.hypot(player.position.x,player.position.z);if(radius>126){const f=126/radius;player.position.x*=f;player.position.z*=f}",
" const floorY=getGroundHeight(player.position.x,player.position.z);if(keys.space&&u.isGrounded){jumpPlayer();keys.space=false}",
" if(u.isGrounded){player.position.y=floorY;u.jumpV=0}else{u.jumpV+=u.gravity*dt;player.position.y+=u.jumpV*dt;if(player.position.y<=floorY){player.position.y=floorY;u.jumpV=0;u.isGrounded=true}}",
" u.motionSpeed=len>0?Math.min(1,len)*speed/8:0;if(carrying){carrying.brainrot.group.position.set(player.position.x,player.position.y+4,player.position.z);carrying.brainrot.group.rotation.y=now*.001}",
" playerMesh.traverse(o=>{if(o.material&&o.material.transparent&&u.cloakUntil<now){o.material.opacity=1;o.material.transparent=false}});",
"}"
].join('\n');
main=replaceBlock(main,'function updateMovement(dt,now){','\nfunction updateBases',newMovement,'updateMovement');

const newCamera=[
"function updateCamera(dt){const yaw=camera.userData.yaw||0,pitch=camera.userData.pitch??.36,target=new THREE.Vector3(player.position.x,player.position.y+1.45,player.position.z),distance=innerWidth<700?13:16,offset=new THREE.Vector3(Math.sin(yaw)*distance,Math.max(4,distance*Math.sin(pitch)+3),Math.cos(yaw)*distance);camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target)}"
].join('\n');
main=replaceBlock(main,'function updateCamera(dt){','\nfunction updateNetwork',newCamera,'updateCamera');

const newSpawn=[
"function spawnBrainrot(force=false,name=null,rarity=null){",
" if(brainrots.length>24&&!force)return;rarity=rarity||weightedRarity();const pair=name?[name,rarity]:chooseCharacter(rarity),model=createCharacter(pair[0],pair[1]);",
" const x=(Math.random()-.5)*5.8,z=-45+Math.random()*4,beltY=centerBelt?centerBelt.position.y+.40:getGroundHeight(x,z)+.3;model.position.set(x,beltY,z);",
" model.userData.spawnedAt=performance.now();model.userData.price=RARITIES[pair[1]].price;model.userData.income=RARITIES[pair[1]].income;",
" const tag=makeTextSprite(pair[0]+' • '+pair[1],RARITIES[pair[1]].color);tag.position.y=5;tag.scale.set(8,1.8,1);model.add(tag);",
" const ring=new THREE.Mesh(new THREE.TorusGeometry(1.8,.08,8,28),new THREE.MeshBasicMaterial({color:RARITIES[pair[1]].color}));ring.rotation.x=Math.PI/2;ring.position.y=.12;model.add(ring);",
" scene.add(model);brainrots.push({group:model,name:pair[0],rarity:pair[1],price:RARITIES[pair[1]].price,income:RARITIES[pair[1]].income,owner:null,baseSlot:null,source:'belt',phase:Math.random()*6,groundY:beltY,speed:2.35});return brainrots[brainrots.length-1];",
"}"
].join('\n');
main=replaceBlock(main,'function spawnBrainrot(force=false,name=null,rarity=null){','\nfunction placeInBase',newSpawn,'spawnBrainrot');

const newBrainrots=[
"function updateBrainrots(now,dt=1/60){",
" brainrots.forEach(b=>{if(b.source==='belt'){b.group.position.y=b.groundY+Math.sin(now*.002+b.phase)*.12;b.group.rotation.y+=dt*.24;b.group.position.z+=(b.speed||2.35)*dt;if(b.group.position.z>33){scene.remove(b.group);b.source='gone'}}else if(b.source==='base'){b.group.position.y=(b.restY??b.group.position.y)+Math.sin(now*.002+b.phase)*.08;b.group.rotation.y+=dt*.18}else if(b.source==='carried'){b.group.rotation.y+=dt*.9}});",
" brainrots=brainrots.filter(b=>b.source!=='gone');if(now-lastSpawn>7200){spawnBrainrot();lastSpawn=now}",
"}"
].join('\n');
main=replaceBlock(main,'function updateBrainrots(now){','\nfunction eventStart',newBrainrots,'updateBrainrots');

main=main.replace('function placeInBase(brainrot,base,slot){brainrot.group.position.copy(base.group.localToWorld(base.slots[slot].position.clone()));brainrot.group.position.y+=.4;','function placeInBase(brainrot,base,slot){brainrot.group.position.copy(base.group.localToWorld(base.slots[slot].position.clone()));brainrot.group.position.y+=.4;brainrot.restY=brainrot.group.position.y;');
main=main.replace('function useItem(){const id=save.equipped;','function useItem(){if(player?.userData)player.userData.swingUntil=performance.now()+420;const id=save.equipped;');

main=replaceBlock(main,'function tick(t){','\nfunction setupNetworkHooks',[
"function tick(t){",
" const dt=Math.min(clock.getDelta(),.04),now=performance.now();",
" updateMovement(dt,now);updatePlayerAnimation(dt,now);updateHold(now);updateBases(now);updateEconomy(dt);updateBrainrots(now,dt);updateEvents(now);updateEffects(dt,now);updateCamera(dt);updateNetwork(now);animateConveyor(dt);renderer.render(scene,camera);",
"}"
].join('\n'),'tick');

const firstTool=main.indexOf('function updateHeldTool(){');const legacyTool=main.lastIndexOf('function updateHeldTool(){');if(legacyTool>firstTool){const equipMarker=main.indexOf('\nfunction equip',legacyTool);if(equipMarker<0)throw new Error('legacy tool end missing');main=main.slice(0,legacyTool)+'function legacyUpdateHeldTool(){}'+main.slice(equipMarker)}
main=main.replace("$('mobile-jump').onpointerdown=e=>{e.preventDefault();player.userData.jumpV=player.userData.gravityUntil>performance.now()?17:9};","$('mobile-jump').onpointerdown=e=>{e.preventDefault();jumpPlayer()};");
main=main.replace('player.userData.jumpV=player.userData.gravityUntil>performance.now()?17:9','jumpPlayer()');
main=main.replace('setupInputs(); setupNetworkHooks(); updateHUD(); renderHotbar();','setupInputs(); updateHUD(); renderHotbar();');
main=main.replace('setupInputs();setupNetworkHooks();updateHUD();renderHotbar();','setupInputs();updateHUD();renderHotbar();');
if(!main.includes('await loadDefaultModels();'))throw new Error('boot model marker missing');
main=main.replace('await loadDefaultModels();','await loadDefaultModels();\n  refreshWorldElevations();');

const mobileCss=[
'/* Mobile HUD and controls layout */',
'@media(max-width:700px){',
' .hud-top{left:10px;right:10px;top:max(8px,env(safe-area-inset-top));gap:6px;flex-wrap:nowrap;max-width:calc(100vw - 20px)}',
' .hud-top .wallet{min-width:102px;padding:7px 9px}.hud-top .event-pill{max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px}.hud-top .player-pill{display:none}',
' .objective{position:absolute;top:76px;left:10px;right:10px;width:auto;max-width:calc(100vw - 20px);min-width:0;display:flex;align-items:flex-start;gap:7px;padding:8px 10px;font-size:11px;line-height:1.45;white-space:normal}',
' .objective b{flex:0 0 auto}.objective span{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}',
' .bottom-right{position:absolute;left:auto;right:12px;bottom:calc(222px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(2,minmax(0,max-content));gap:6px;max-width:calc(100vw - 24px)}',
' .bottom-right .action-button{min-height:38px;padding:7px 10px;font-size:10px;white-space:nowrap}',
' .bottom-left{position:absolute;left:12px;right:auto;bottom:calc(226px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:5px}.bottom-left .stat-chip{padding:5px 8px;font-size:10px}',
' .hotbar{bottom:calc(124px + env(safe-area-inset-bottom));max-width:calc(100vw - 32px);width:max-content;overflow-x:auto;scrollbar-width:none}.hotbar::-webkit-scrollbar{display:none}',
' .mobile-controls{position:fixed;display:flex!important;left:14px;right:14px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:12;align-items:flex-end;justify-content:space-between;gap:12px;pointer-events:none}',
' .joystick{width:104px;height:104px;flex:0 0 104px;pointer-events:auto;touch-action:none;background:rgba(19,37,34,.82);border:1px solid rgba(255,255,255,.42);box-shadow:0 5px 20px #0005}',
' .mobile-actions{display:grid;grid-template-columns:repeat(2,52px);grid-auto-rows:52px;gap:8px;flex:0 0 auto;pointer-events:auto}',
' .mobile-actions button{width:52px;height:52px;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(34,57,51,.94);font-size:22px;box-shadow:0 5px 16px #0005;touch-action:manipulation}',
' #mobile-jump{background:rgba(47,114,99,.96)}#mobile-hit{background:rgba(113,76,53,.96)}#mobile-steal{background:rgba(52,91,132,.96)}#mobile-use{background:rgba(120,83,153,.96)}',
'}',
'@media(max-width:390px){.hud-top .wallet{min-width:92px}.objective{top:72px;font-size:10px}.bottom-right{bottom:calc(218px + env(safe-area-inset-bottom));right:8px}.bottom-right .action-button{padding:6px 7px;font-size:9px}.joystick{width:94px;height:94px;flex-basis:94px}.mobile-actions{grid-template-columns:repeat(2,48px);grid-auto-rows:48px}.mobile-actions button{width:48px;height:48px}.hotbar{bottom:calc(116px + env(safe-area-inset-bottom))}}',
'@media(orientation:landscape) and (max-height:520px){.mobile-controls{bottom:calc(6px + env(safe-area-inset-bottom))}.joystick{width:82px;height:82px;flex-basis:82px}.mobile-actions{grid-template-columns:repeat(4,46px);grid-auto-rows:46px}.mobile-actions button{width:46px;height:46px}.hotbar{bottom:calc(90px + env(safe-area-inset-bottom))}.bottom-right{bottom:calc(150px + env(safe-area-inset-bottom));grid-template-columns:repeat(3,max-content)}.bottom-left{bottom:calc(150px + env(safe-area-inset-bottom))}}'
].join('\n');
css+='\n'+mobileCss;
write('src/main.js',main);write('index.html',html);write('src/style.css',css);
console.log('Applied comprehensive world, height, physics, animation and mobile UI patch.');
