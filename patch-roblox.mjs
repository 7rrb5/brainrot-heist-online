import fs from 'node:fs';
const read = p => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s);
function replaceBlock(source, start, end, replacement, label) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Missing source section: ' + label);
  return source.slice(0, a) + replacement + '\n' + source.slice(b);
}
let main = read('src/main.js');
let html = read('index.html');
let css = read('src/style.css');

if (!main.includes("from 'three/addons/geometries/RoundedBoxGeometry.js'")) {
  main = main.replace(
    "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';",
    "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';\nimport { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';"
  );
}

const playerBlock = [
"function buildPlayer(){",
" player=new THREE.Group();player.name='RobloxPlayer';",
" player.userData={jumpV:0,isGrounded:true,gravity:-25,speedUntil:0,gravityUntil:0,cloakUntil:0,stunnedUntil:0,swingUntil:0,walkPhase:0,motionSpeed:0};",
" player.isGrounded=true;",
" playerMesh=new THREE.Group();playerMesh.name='R6_Blocky_Rig';",
" const skin=new THREE.MeshStandardMaterial({color:0xffc58f,roughness:.78});",
" const shirt=new THREE.MeshStandardMaterial({color:0x24a9a0,roughness:.62,metalness:.04});",
" const shirtDark=new THREE.MeshStandardMaterial({color:0x176e70,roughness:.7});",
" const pants=new THREE.MeshStandardMaterial({color:0x253b62,roughness:.78});",
" const shoe=new THREE.MeshStandardMaterial({color:0x151d28,roughness:.72});",
" const shoeAccent=new THREE.MeshStandardMaterial({color:0xffc84d,roughness:.48,metalness:.12});",
" const hairMat=new THREE.MeshStandardMaterial({color:0x34251e,roughness:.9});",
" const eyeMat=new THREE.MeshBasicMaterial({color:0x101820});",
" const whiteMat=new THREE.MeshBasicMaterial({color:0xffffff});",
" const seamMat=new THREE.MeshStandardMaterial({color:0xe6fff3,roughness:.45,metalness:.1});",
" const box=(w,h,d,r=.07)=>new RoundedBoxGeometry(w,h,d,4,r);",
" const mesh=(geo,material,x,y,z,parent)=>{const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};",
" const torso=new THREE.Group();torso.name='Torso';torso.position.set(0,1.48,0);playerMesh.add(torso);",
" mesh(box(1.12,1.28,.62,.09),shirt,0,0,0,torso);",
" mesh(box(1.14,.22,.64,.045),shirtDark,0,.39,.006,torso);",
" mesh(box(.16,.55,.045,.025),seamMat,0,-.02,.325,torso);",
" mesh(box(.36,.22,.05,.035),shoeAccent,-.29,.34,.33,torso);",
" const badge=mesh(new THREE.CircleGeometry(.11,20),shoeAccent,.29,.35,.336,torso);badge.rotation.y=0;",
" const head=new THREE.Group();head.name='HeadJoint';head.position.set(0,2.24,0);playerMesh.add(head);",
" const headCube=mesh(box(.98,.94,.92,.16),skin,0,.49,0,head);",
" mesh(box(1.02,.18,.96,.08),hairMat,0,.96,-.025,head);",
" mesh(box(.34,.22,.42,.07),hairMat,-.31,.83,.2,head);",
" for(const side of [-1,1]){",
"  mesh(new THREE.SphereGeometry(.105,14,12),eyeMat,side*.22,.55,.468,head);",
"  mesh(new THREE.SphereGeometry(.032,10,8),whiteMat,side*.19,.59,.55,head);",
" }",
" const smileCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.16,.31,.477),new THREE.Vector3(-.08,.26,.51),new THREE.Vector3(0,.245,.515),new THREE.Vector3(.08,.26,.51),new THREE.Vector3(.16,.31,.477)]);",
" mesh(new THREE.TubeGeometry(smileCurve,16,.024,7,false),eyeMat,0,0,0,head);",
" const earMat=new THREE.MeshStandardMaterial({color:0x9d5d45,roughness:.82});",
" mesh(box(.17,.25,.18,.05),earMat,-.51,.47,0,head);mesh(box(.17,.25,.18,.05),earMat,.51,.47,0,head);",
" function makeArm(side){",
"  const pivot=new THREE.Group();pivot.name=side<0?'LeftShoulder':'RightShoulder';pivot.position.set(side*.72,1.96,0);playerMesh.add(pivot);",
"  const sleeve=mesh(box(.48,1.04,.5,.075),shirt,0,-.52,0,pivot);",
"  mesh(box(.5,.18,.52,.04),shirtDark,0,-.99,0,pivot);",
"  const hand=new THREE.Group();hand.name=side<0?'LeftHand':'RightHand';hand.position.set(0,-1.13,.015);pivot.add(hand);",
"  mesh(box(.44,.3,.46,.07),skin,0,-.02,0,hand);",
"  return {pivot,hand,sleeve};",
" }",
" function makeLeg(side){",
"  const pivot=new THREE.Group();pivot.name=side<0?'LeftHip':'RightHip';pivot.position.set(side*.29,.92,0);playerMesh.add(pivot);",
"  mesh(box(.52,.94,.58,.055),pants,0,-.46,0,pivot);",
"  mesh(box(.62,.25,.78,.07),shoe,0,-.93,.105,pivot);",
"  mesh(box(.48,.055,.08,.02),shoeAccent,0,-.84,.48,pivot);",
"  return {pivot};",
" }",
" const leftArm=makeArm(-1),rightArm=makeArm(1),leftLeg=makeLeg(-1),rightLeg=makeLeg(1);",
" player.add(playerMesh);",
" playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,28),new THREE.MeshBasicMaterial({color:0x07100e,transparent:true,opacity:.23,depthWrite:false}));",
" playerShadow.rotation.x=-Math.PI/2;playerShadow.position.y=.025;player.add(playerShadow);",
" playerRig={torso,head,leftArm,rightArm,leftLeg,rightLeg,toolId:null,tool:null};",
" player.position.set(0,0,7);scene.add(player);updateHeldTool();",
"}",
"function updateHeldTool(){",
" if(!playerRig||!save)return;const id=save.equipped||'basic-bat';if(playerRig.toolId===id)return;",
" if(playerRig.tool&&playerRig.tool.parent)playerRig.tool.parent.remove(playerRig.tool);",
" const tool=new THREE.Group();tool.name='EquippedTool';const box=(w,h,d,r=.07)=>new RoundedBoxGeometry(w,h,d,4,r);const addToolMesh=(geo,material,x,y,z,parent)=>{const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};",
" if(id==='basic-bat'||id==='tung-bat'){",
"  const special=id==='tung-bat';const handle=addToolMesh(new THREE.CylinderGeometry(.055,.065,.46,10),mat(0x65452b),0,-.13,0,tool);",
"  const barrel=addToolMesh(new THREE.CylinderGeometry(special?.17:.115,special?.12:.085,.86,14),new THREE.MeshStandardMaterial({color:special?0x8267ff:0xc28a4c,metalness:.3,roughness:.38,emissive:special?0x4c2cba:0x2f1705,emissiveIntensity:.42}),0,.42,0,tool);",
"  if(special){const orb=addToolMesh(new THREE.SphereGeometry(.18,12,10),mat(0x75e6ff),0,.78,0,tool);}",
" }else if(id==='freeze-gun'||id==='impulse'){",
"  addToolMesh(box(.3,.7,.34,.06),mat(id==='freeze-gun'?0x72dfff:0xff8c54,.35,.45),0,.04,0,tool);",
"  const barrel=addToolMesh(new THREE.CylinderGeometry(.09,.09,.4,12),mat(0x263c4d,.3,.6),0,.22,.18,tool);barrel.rotation.x=Math.PI/2;",
" }else{",
"  const coil=new THREE.Mesh(new THREE.TorusGeometry(.24,.075,8,24),new THREE.MeshStandardMaterial({color:0x62e8df,emissive:0x1b8c7f,emissiveIntensity:.55}));coil.rotation.x=Math.PI/2;tool.add(coil);",
"  addToolMesh(new THREE.CylinderGeometry(.07,.07,.42,10),mat(0xa6e7df),0,-.18,0,tool);",
" }",
" tool.position.set(0,-.02,.22);tool.rotation.z=-.12;playerRig.rightArm.hand.add(tool);playerRig.tool=tool;playerRig.toolId=id;heldTool=tool;",
"}",
"function updatePlayerAnimation(dt,now){",
" if(!player||!playerRig)return;const u=player.userData,r=playerRig;",
" const moving=u.motionSpeed>.06;const phase=u.walkPhase=(u.walkPhase||0)+dt*(moving?9+u.motionSpeed*5:1.55);",
" const stride=moving?Math.sin(phase)*Math.min(.9,.46+u.motionSpeed*.42):0;",
" const jump=!u.isGrounded,carryingNow=!!carrying,swinging=now<u.swingUntil;",
" const damp=(current,target)=>THREE.MathUtils.damp(current,target,13,dt);",
" const breath=Math.sin(now*.0022);r.torso.position.y=damp(r.torso.position.y,1.48+breath*.025);",
" r.torso.rotation.x=damp(r.torso.rotation.x,moving&&u.motionSpeed>.95?.13:0);",
" r.head.rotation.y=damp(r.head.rotation.y,Math.sin(now*.0011)*.045);",
" const swingPhase=swinging?Math.max(0,1-(u.swingUntil-now)/520):0;",
" const swingArc=swinging?Math.sin(Math.min(1,swingPhase)*Math.PI)*1.75:0;",
" if(carryingNow){",
"  r.leftArm.pivot.rotation.z=damp(r.leftArm.pivot.rotation.z,2.78);r.rightArm.pivot.rotation.z=damp(r.rightArm.pivot.rotation.z,-2.78);",
"  r.leftArm.pivot.rotation.x=damp(r.leftArm.pivot.rotation.x,0);r.rightArm.pivot.rotation.x=damp(r.rightArm.pivot.rotation.x,0);",
" }else if(jump){",
"  r.leftArm.pivot.rotation.z=damp(r.leftArm.pivot.rotation.z,2.48);r.rightArm.pivot.rotation.z=damp(r.rightArm.pivot.rotation.z,-2.48);",
"  r.leftArm.pivot.rotation.x=damp(r.leftArm.pivot.rotation.x,-.18);r.rightArm.pivot.rotation.x=damp(r.rightArm.pivot.rotation.x,-.18);",
" }else{",
"  r.leftArm.pivot.rotation.z=damp(r.leftArm.pivot.rotation.z,.035);",
"  r.rightArm.pivot.rotation.z=damp(r.rightArm.pivot.rotation.z,-.035);",
"  r.leftArm.pivot.rotation.x=damp(r.leftArm.pivot.rotation.x,stride);",
"  r.rightArm.pivot.rotation.x=damp(r.rightArm.pivot.rotation.x,-stride-swingArc);",
" }",
" r.leftLeg.pivot.rotation.x=damp(r.leftLeg.pivot.rotation.x,jump?.48:(carryingNow?-.06:stride));",
" r.rightLeg.pivot.rotation.x=damp(r.rightLeg.pivot.rotation.x,jump?-.42:(carryingNow?-.06:-stride));",
" r.leftLeg.pivot.rotation.z=damp(r.leftLeg.pivot.rotation.z,0);r.rightLeg.pivot.rotation.z=damp(r.rightLeg.pivot.rotation.z,0);",
" if(playerShadow)playerShadow.material.opacity=jump?.11:.23;player.isGrounded=u.isGrounded;",
" updateHeldTool();",
"}"
].join('\n');

main = replaceBlock(main, 'function buildPlayer(){', '\nfunction buildBases', playerBlock, 'Roblox player rig');

const charBlock = [
"function createFallbackBrainrot(visual,name,rarity,color){",
" const hash=[...String(name)].reduce((a,c)=>((a*31)+c.charCodeAt(0))>>>0,7);const shape=hash%4;",
" const mainColor=new THREE.Color(color);mainColor.offsetHSL(((hash%19)-9)/180,.02,((hash%13)-6)/160);",
" const bodyMat=new THREE.MeshStandardMaterial({color:mainColor,roughness:.56,metalness:.04});",
" const accentMat=new THREE.MeshStandardMaterial({color:new THREE.Color(color).offsetHSL(.12,.12,.1),roughness:.45,metalness:.14,emissive:color,emissiveIntensity:.08});",
" const eyeMat=new THREE.MeshStandardMaterial({color:0x101820,roughness:.18});const white=new THREE.MeshBasicMaterial({color:0xffffff});",
" const add=(geo,matl,x,y,z)=>{const o=new THREE.Mesh(geo,matl);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;visual.add(o);return o};",
" if(shape===0)add(new RoundedBoxGeometry(1.55,1.28,1.05,4,.14),bodyMat,0,1.05,0);",
" else if(shape===1){const body=add(new THREE.SphereGeometry(.86,18,16),bodyMat,0,1.15,0);body.scale.set(1.05,1.18,.9)}",
" else if(shape===2){const body=add(new THREE.CylinderGeometry(.68,.9,1.55,12),bodyMat,0,1.05,0);body.rotation.z=.08}",
" else add(new RoundedBoxGeometry(1.32,1.45,1.08,3,.11),bodyMat,0,1.05,0);",
" const headGeo=shape===1?new THREE.SphereGeometry(.62,18,16):new RoundedBoxGeometry(1.08,.98,.92,4,.14);",
" add(headGeo,bodyMat,0,2.22,.02);",
" for(const side of [-1,1]){",
"  add(new THREE.SphereGeometry(.105,12,10),eyeMat,side*.23,2.34,.47);",
"  add(new THREE.SphereGeometry(.033,8,8),white,side*.20,2.38,.555);",
"  const arm=add(new RoundedBoxGeometry(.34,.82,.38,3,.06),bodyMat,side*.92,1.13,0);arm.rotation.z=side*.16;",
"  add(new RoundedBoxGeometry(.4,.42,.42,3,.06),bodyMat,side*.36,.25,.05);",
" }",
" const mouthCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.15,2.04,.49),new THREE.Vector3(0,1.98,.52),new THREE.Vector3(.15,2.04,.49)]);",
" add(new THREE.TubeGeometry(mouthCurve,12,.025,6,false),eyeMat,0,0,0);",
" if(hash%2===0){const horn=add(new RoundedBoxGeometry(.24,.48,.24,3,.04),accentMat,-.28,2.92,0);horn.rotation.z=-.28;const horn2=horn.clone();horn2.position.x=.28;horn2.rotation.z=.28;visual.add(horn2)}",
" const feetMat=new THREE.MeshStandardMaterial({color:0x202a36,roughness:.72});",
" add(new RoundedBoxGeometry(.48,.24,.68,3,.05),feetMat,-.38,.12,.12);add(new RoundedBoxGeometry(.48,.24,.68,3,.05),feetMat,.38,.12,.12);",
"}",
"function createCharacter(name,rarity){",
" const root=new THREE.Group();root.name='Brainrot_'+String(name).replace(/[^a-z0-9]/gi,'_');",
" const visual=new THREE.Group();visual.name='VisibleCharacterModel';root.add(visual);",
" const color=RARITIES[rarity]?.color||0x78d7c6;",
" const src=(eventState==='blood'&&mutationNodes.get('Bloodrot')?.get(name))||modelNodes.get(name);",
" let usedSource=false;",
" if(src){",
"  try{const clone=src.clone(true);visual.add(clone);clone.updateMatrixWorld(true);let bounds=new THREE.Box3().setFromObject(clone);let size=bounds.getSize(new THREE.Vector3());",
"   if(!bounds.isEmpty()&&Number.isFinite(size.x+size.y+size.z)&&Math.max(size.x,size.y,size.z)>.001){",
"    const max=Math.max(size.x,size.y,size.z);clone.scale.multiplyScalar(3.35/max);clone.updateMatrixWorld(true);bounds=new THREE.Box3().setFromObject(clone);const center=bounds.getCenter(new THREE.Vector3());clone.position.x-=center.x;clone.position.y-=bounds.min.y;clone.position.z-=center.z;clone.updateMatrixWorld(true);",
"    let visibleMeshes=0;clone.traverse(o=>{if(o.isMesh){visibleMeshes++;o.castShadow=true;o.receiveShadow=true;const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{if(m){m.side=THREE.DoubleSide;if(m.map)m.map.colorSpace=THREE.SRGBColorSpace}})}});",
"    usedSource=visibleMeshes>0;",
"   }",
"   if(!usedSource){visual.remove(clone)}",
"  }catch(error){console.warn('Could not clone Brainrot source model:',name,error);visual.clear()}",
" }",
" if(!usedSource)createFallbackBrainrot(visual,name,rarity,color);",
" const aura=new THREE.Mesh(new THREE.TorusGeometry(1.18,.075,10,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92,depthWrite:false}));aura.rotation.x=-Math.PI/2;aura.position.y=.055;aura.name='RarityAura';root.add(aura);",
" const light=new THREE.PointLight(color,2.2,7,2);light.position.set(0,1.65,0);root.add(light);",
" root.userData={name,rarity,visualHeight:3.35,usesFallback:!usedSource};return root;",
"}"
].join('\n');

main = replaceBlock(main, 'function createCharacter(name,rarity){', '\nfunction weightedRarity', charBlock, 'Brainrot 3D model builder');

const spawnBlock = [
"function spawnBrainrot(force=false,name=null,rarity=null){",
" if(brainrots.length>24&&!force)return;",
" rarity=rarity||weightedRarity();const pair=name?[name,rarity]:chooseCharacter(rarity);",
" const price=RARITIES[pair[1]]?.price??100,income=RARITIES[pair[1]]?.income??2,color=RARITIES[pair[1]]?.color??0x78d7c6;",
" const model=createCharacter(pair[0],pair[1]);",
" const x=(Math.random()-.5)*5.8,z=-45+Math.random()*4;",
" const beltY=centerBelt?centerBelt.position.y+.405:getGroundHeight(x,z)+.34;",
" model.position.set(x,beltY,z);model.userData.spawnedAt=performance.now();model.userData.price=price;model.userData.income=income;",
" const label=makeTextSprite(pair[0]+'\\n$'+fmt(price)+'  •  '+pair[1],color);label.position.set(0,4.25,0);label.scale.set(9.6,2.35,1);label.renderOrder=5;model.add(label);",
" const sceneRing=new THREE.Mesh(new THREE.TorusGeometry(1.62,.09,10,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92,depthWrite:false}));sceneRing.rotation.x=-Math.PI/2;sceneRing.position.y=.09;sceneRing.name='RarityGlowRing';model.add(sceneRing);",
" scene.add(model);",
" const brainrot={group:model,name:pair[0],rarity:pair[1],price,income,owner:null,baseSlot:null,source:'belt',phase:Math.random()*Math.PI*2,groundY:beltY,speed:2.35};",
" brainrots.push(brainrot);return brainrot;",
"}"
].join('\n');

main = replaceBlock(main, 'function spawnBrainrot(force=false,name=null,rarity=null){', '\nfunction placeInBase', spawnBlock, 'Brainrot spawn');

const brainrotUpdate = [
"function updateBrainrots(now,dt=1/60){",
" brainrots.forEach(b=>{",
"  if(b.source==='belt'){",
"   b.group.position.y=b.groundY+Math.sin(now*.002+b.phase)*.075;",
"   b.group.rotation.y+=dt*.22;b.group.position.z+=(b.speed||2.35)*dt;",
"   const aura=b.group.getObjectByName('RarityGlowRing');if(aura)aura.rotation.z+=dt*.85;",
"   if(b.group.position.z>33){scene.remove(b.group);b.source='gone'}",
"  }else if(b.source==='base'){",
"   b.group.position.y=(b.restY??b.group.position.y)+Math.sin(now*.002+b.phase)*.065;b.group.rotation.y+=dt*.16;",
"  }else if(b.source==='carried'){b.group.rotation.y+=dt*.7}",
" });",
" brainrots=brainrots.filter(b=>b.source!=='gone');",
" if(now-lastSpawn>7200){spawnBrainrot();lastSpawn=now}",
"}"
].join('\n');

main = replaceBlock(main, 'function updateBrainrots(now,dt=1/60){', '\nfunction eventStart', brainrotUpdate, 'Brainrot animation');

const cameraBlock = [
"function updateCamera(dt){",
" if(!player||!camera)return;",
" const yaw=camera.userData.yaw||0;",
" const target=new THREE.Vector3(player.position.x,player.position.y+1.58,player.position.z);",
" const offset=new THREE.Vector3(Math.sin(yaw)*12,8,Math.cos(yaw)*12);",
" const desired=target.clone().add(offset);",
" camera.position.lerp(desired,1-Math.pow(.0008,dt));",
" camera.lookAt(target);playerMesh.visible=true;",
"}"
].join('\n');
main = replaceBlock(main, 'function updateCamera(dt){', '\nfunction updateNetwork', cameraBlock, 'third person camera');

main = main.replace(
  "carrying.brainrot.group.position.set(player.position.x,player.position.y+4,player.position.z)",
  "carrying.brainrot.group.position.set(player.position.x,player.position.y+3.22,player.position.z)"
);
main = main.replace(
  "const r=.48,bottom=player.position.y+.08,top=player.position.y+2.72;",
  "const r=.52,bottom=player.position.y+.04,top=player.position.y+3.25;"
);
main = main.replace(
  "function useItem(){if(player?.userData)player.userData.swingUntil=performance.now()+420;const id=save.equipped;",
  "function useItem(){const id=save.equipped;if(['basic-bat','tung-bat','freeze-gun','boogie','impulse'].includes(id)&&player?.userData)player.userData.swingUntil=performance.now()+520;"
);
main = main.replace("g.scale.setScalar(.6);scene.add(g);", "g.scale.setScalar(.55);scene.add(g);");
main = main.replace("roof.name='glass-open-roof';g.add(roof);", "roof.name='glass-open-roof';roof.visible=false;g.add(roof);");
main = main.replace(
  "const gateFrame=new THREE.Mesh(new THREE.BoxGeometry(18,.4,.6),new THREE.MeshStandardMaterial({color:0xeafff2,metalness:.3,roughness:.28,emissive:colors[i],emissiveIntensity:.18}));gateFrame.position.set(0,5.2,10);g.add(gateFrame);",
  "const gateFrame=new THREE.Mesh(new THREE.BoxGeometry(18,.4,.6),new THREE.MeshStandardMaterial({color:0xeafff2,metalness:.3,roughness:.28,emissive:colors[i],emissiveIntensity:.18}));gateFrame.position.set(0,5.2,10);g.add(gateFrame);for(const px of [-8.8,8.8]){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.6,5.2,.7),wallMat.clone());pillar.position.set(px,2.6,10);pillar.userData.solid=true;pillar.name='gate-pillar';pillar.castShadow=true;g.add(pillar)}"
);

const labelSprite = [
"function makeTextSprite(text,color=0xffffff){",
" const c=document.createElement('canvas');c.width=640;c.height=160;const x=c.getContext('2d');",
" const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;",
" const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:true}));sprite.scale.set(9,2.25,1);",
" sprite.userData.setText=(value)=>{",
"  x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(10,20,18,.84)';x.beginPath();x.roundRect(5,5,630,150,26);x.fill();",
"  const lines=String(value).split('\\n').slice(0,2);x.textAlign='center';x.textBaseline='middle';",
"  if(lines.length===1){x.font='bold 42px Changa, sans-serif';x.fillStyle='#fff';x.fillText(lines[0],320,82,590)}",
"  else{x.font='bold 37px Changa, sans-serif';x.fillStyle='#fff';x.fillText(lines[0],320,57,590);x.font='bold 31px Changa, sans-serif';x.fillStyle='#ffe18b';x.fillText(lines[1],320,111,590)}",
"  tex.needsUpdate=true;",
" };sprite.userData.setText(text);return sprite;",
"}"
].join('\n');

main = replaceBlock(main, 'function makeTextSprite(text,color=0xffffff){', '\nasync function loadMutationCollection', labelSprite, 'floating label text');

const mobileCss = [
'/* Rebalanced mobile action zones: utilities on the right side, controls at the bottom corners */',
'@media(max-width:700px){',
' .bottom-right{position:fixed;top:50%;bottom:auto;right:8px;left:auto;transform:translateY(-50%);display:flex;flex-direction:column;gap:7px;max-width:132px;z-index:11}',
' .bottom-right .action-button{min-height:38px;max-width:132px;padding:7px 9px;font-size:10px;line-height:1.25;white-space:normal;border-radius:12px;box-shadow:0 5px 16px #0005}',
' .bottom-left{left:10px;right:auto;bottom:calc(220px + env(safe-area-inset-bottom));z-index:10}',
' .mobile-controls{left:12px;right:12px;bottom:calc(8px + env(safe-area-inset-bottom));justify-content:space-between}',
' .mobile-actions{grid-template-columns:repeat(2,50px);grid-auto-rows:50px;gap:7px}',
' .mobile-actions button{width:50px;height:50px}',
' #mobile-use{font-size:19px}',
'}',
'@media(max-width:390px){.bottom-right{right:6px;max-width:112px}.bottom-right .action-button{max-width:112px;font-size:9px;padding:6px 7px}.bottom-left{bottom:calc(218px + env(safe-area-inset-bottom))}.mobile-actions{grid-template-columns:repeat(2,46px);grid-auto-rows:46px}.mobile-actions button{width:46px;height:46px}}'
].join('\n');
css += '\n' + mobileCss;
html = html.replace('<button id="mobile-use">⚡</button>', '<button id="mobile-use" aria-label="استخدام الأداة المختارة أو السرعة">💨</button>');

write('src/main.js', main);
write('index.html', html);
write('src/style.css', css);
console.log('Applied Roblox R6 block rig, procedural animations, corrected Brainrot model transforms/fallbacks, camera follow, base size/open roofs, gate columns and mobile utility dock.');
