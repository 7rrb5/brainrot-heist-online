import fs from 'node:fs';
const file='src/main.js';
let main=fs.readFileSync(file,'utf8');
function block(start,end,replacement,label){
 const a=main.indexOf(start),b=main.indexOf(end,a+start.length);
 if(a<0||b<0)throw new Error('Missing '+label);
 main=main.slice(0,a)+replacement+'\n'+main.slice(b);
}
function once(from,to,label){
 if(!main.includes(from))throw new Error('Missing '+label);
 main=main.replace(from,to);
}

// Do not create replacement houses. The imported Original_Custom_Map FBX is the only
// source of visible buildings; these groups are invisible gameplay anchors only.
const bases=[
"function buildBases(){",
" const colors=[0x63c8b0,0x63a5d8,0xe6a35d,0xb58be4,0xd77d82,0x92bd63,0x64a4a6,0xd1b75e];",
" const pedestalGeo=sharedCylinderGeometry(.48,.56,.22,14);",
" const ringGeo=sharedTorusGeometry(.56,.045,7,20);",
" for(let i=0;i<8;i++){",
"  const angle=(Math.PI*2*i/8)-Math.PI/2;const x=Math.cos(angle)*11.2,z=Math.sin(angle)*11.2;",
"  basePositions.push(new THREE.Vector3(x,0,z));",
"  const g=new THREE.Group();g.name='BaseGameplayAnchor_'+i;g.position.set(x,0,z);",
"  const gateMat=new THREE.MeshBasicMaterial({color:0x58ffe0,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide});",
"  const gate=new THREE.Mesh(sharedBoxGeometry(6.2,2.4,.08),gateMat);gate.position.set(0,1.2,3.8);gate.name='laser-gate';gate.userData.gateBarrier=true;g.add(gate);",
"  const name=makeTextSprite(i===save.base?'قاعدتك':'قاعدة '+(i+1),colors[i]);name.position.set(0,3.1,0);name.scale.set(3.8,.9,1);g.add(name);",
"  const timerSprite=makeTextSprite('OPEN',0x55f6d5);timerSprite.position.set(0,2.2,3.9);timerSprite.scale.set(2.2,.55,1);g.add(timerSprite);",
"  const collect=makePad(0xffd45d,'COLLECT');collect.position.set(-1.6,.16,1.8);g.add(collect);",
"  const rebirth=makePad(0x9e8bff,'REBIRTH');rebirth.position.set(1.6,.16,1.8);g.add(rebirth);",
"  const slots=[];",
"  for(let s=0;s<8;s++){",
"   const px=-1.55+(s%4)*1.03,pz=-1.2+Math.floor(s/4)*1.05;",
"   const ped=new THREE.Mesh(pedestalGeo,sharedMaterial(0x667d72,.45,.15));ped.position.set(px,.16,pz);g.add(ped);",
"   const ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:colors[i]}));ring.rotation.x=-Math.PI/2;ring.position.set(px,.29,pz);g.add(ring);",
"   slots.push({position:new THREE.Vector3(px,.34,pz),group:null,brainrot:null});",
"  }",
"  scene.add(g);bases.push({id:i,group:g,gate,slots,shieldUntil:0,timerSprite,color:colors[i],owner:i===save.base?save.name:'Player '+(i+1),isMine:i===save.base,collect,rebirth});",
" }",
"}"
].join('\n');
block('function buildBases(){','\nfunction seedNpcBases',bases,'replace generated base buildings with gameplay anchors');

// Raycast the real FBX walkable surfaces. The old hard-coded y=0 made the rig sink
// whenever the original map floor was slightly above the FBX origin.
const grounding=[
"function getGroundHeight(x=0,z=0){",
" if(!worldMap||!worldMapBounds||!raycaster)return 0;",
" const originY=worldMapBounds.max.y+30;raycaster.set(new THREE.Vector3(x,originY,z),new THREE.Vector3(0,-1,0));",
" const hits=raycaster.intersectObject(worldMap,true);",
" for(const hit of hits){if(!hit.face)continue;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);",
"  if(normal.y>.62&&hit.point.y>=-.12&&hit.point.y<=2.2)return hit.point.y+.015;",
" }",
" return 0;",
"}",
"function refreshWorldElevations(){",
" for(const base of bases){base.group.position.y=getGroundHeight(base.group.position.x,base.group.position.z);base.group.updateMatrixWorld(true)}",
" if(centerBelt){centerBelt.position.y=0;centerBelt.updateMatrixWorld(true)}",
" if(player){player.position.y=getGroundHeight(player.position.x,player.position.z);player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true}",
" rebuildCollisionBoxes();",
"}"
].join('\n');
block('function getGroundHeight(){return 0}','\nfunction rebuildCollisionBoxes()',grounding,'replace flat ground height with FBX raycast');

// Scale down the avatar while preserving a small positive shoe clearance above the floor.
once("player.add(playerMesh);","playerMesh.scale.setScalar(.72);playerMesh.position.y=.15;player.add(playerMesh);","scale avatar and lift shoe soles");
once("const radius=.52,bottom=player.position.y+.04,top=player.position.y+3.25;","const radius=.38,bottom=player.position.y+.02,top=player.position.y+2.45;","scale collision capsule to smaller avatar");

// Ground the player on the actual walkable surface instead of y=0.
once("const floorY=0;if(keys.space&&u.isGrounded){jumpPlayer();keys.space=false}","const floorY=getGroundHeight(player.position.x,player.position.z);if(keys.space&&u.isGrounded){jumpPlayer();keys.space=false}","raycast movement floor");
once("if(u.isGrounded){player.position.y=0;u.jumpV=0}else{u.jumpV+=u.gravity*dt;player.position.y+=u.jumpV*dt;if(player.position.y<=0){player.position.y=0;u.jumpV=0;u.isGrounded=true}}player.isGrounded=u.isGrounded;","if(u.isGrounded){player.position.y=floorY;u.jumpV=0}else{u.jumpV+=u.gravity*dt;player.position.y+=u.jumpV*dt;const landing=getGroundHeight(player.position.x,player.position.z);if(player.position.y<=landing){player.position.y=landing;u.jumpV=0;u.isGrounded=true}}player.isGrounded=u.isGrounded;","land on raycast floor");

// Extend the conveyor along the complete original map and send Brainrots from one end
// (the black rear doorway) all the way to the opposite doorway.
once("centerBelt.scale.set(.18,1,.18);","centerBelt.scale.set(.18,1,.55);","extend conveyor over map length");
once("const x=(Math.random()-.5)*1.044,z=-8.1+Math.random()*.72;","const mapMinZ=worldMapBounds?worldMapBounds.min.z:-22.5;const mapMaxZ=worldMapBounds?worldMapBounds.max.z:22.5;const x=(Math.random()-.5)*1.15,z=mapMinZ+2.1+Math.random()*.65;","spawn Brainrots at rear doorway");
once("if(b.group.position.z>6.12){scene.remove(b.group);b.source='gone'}","if(b.group.position.z>(worldMapBounds?worldMapBounds.max.z-2.1:20.4)){scene.remove(b.group);b.source='gone'}","despawn Brainrots at opposite doorway");

// Ensure the conveyor starts at the map's near end, and the character's root remains
// grounded after initial FBX placement. Preserve imported FBX colors and textures.
once("const beltY=.8;","const beltY=.8;","keep Brainrots above belt");
once("await loadDefaultModels();","await loadDefaultModels();refreshWorldElevations();","refresh grounded position after model/map load");

fs.writeFileSync(file,main);
console.log('Applied FBX surface grounding, smaller Roblox avatar, original-map-only buildings, and full-length doorway-to-doorway Brainrot conveyor.');
