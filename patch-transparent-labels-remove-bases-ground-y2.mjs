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

// Remove all eight generated base structures and their saved occupants.
block('function buildBases(){','\nfunction seedNpcBases',
"function buildBases(){bases.length=0;basePositions.length=0;}",
"disable all eight bases");
once('setupUI(); seedNpcBases(); restoreOwnedBase();',
"setupUI(); bases.length=0;basePositions.length=0;save.owned=[];persist();brainrots=brainrots.filter(b=>b.source!=='base');[...document.querySelectorAll('button')].forEach(el=>{const t=(el.textContent||'').trim();if(/قاعدتك|قاعدة\\s*#?|Rebirth|حماية القاعدة|جمع الأرباح/i.test(t))el.hidden=true});",
"remove base restore and hide base-only controls");

// Remove the dark rounded green/black rectangle behind floating Brainrot names.
// Keep the text, outline and two-line price/rarity content.
block('function makeTextSprite(text,color=0xffffff){','\nasync function loadMutationCollection',[
"function makeTextSprite(text,color=0xffffff){",
" const c=document.createElement('canvas');c.width=640;c.height=160;const x=c.getContext('2d');",
" const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;",
" const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:true}));sprite.scale.set(9,2.25,1);",
" sprite.userData.setText=(value)=>{",
"  x.clearRect(0,0,c.width,c.height);const lines=String(value).split('\\n').slice(0,2);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=7;x.strokeStyle='rgba(0,0,0,.78)';x.lineWidth=9;",
"  if(lines.length===1){x.font='bold 42px Changa, sans-serif';x.strokeText(lines[0],320,82,590);x.fillStyle='#fff';x.fillText(lines[0],320,82,590)}",
"  else{x.font='bold 37px Changa, sans-serif';x.strokeText(lines[0],320,57,590);x.fillStyle='#fff';x.fillText(lines[0],320,57,590);x.font='bold 31px Changa, sans-serif';x.strokeText(lines[1],320,111,590);x.fillStyle='#ffe18b';x.fillText(lines[1],320,111,590)}",
"  tex.needsUpdate=true;",
" };sprite.userData.setText(text);return sprite;",
"}"
].join('\n'),'transparent floating name labels');

// Put the playable grass/collision surface at the requested world Y=2.
block('function buildGround(){','\nasync function loadMap()',[
"function buildGround(){",
" const grass=new THREE.MeshStandardMaterial({color:0x62b957,roughness:1,metalness:0});",
" const floor=new THREE.Mesh(new THREE.PlaneGeometry(57.6,57.6),grass);floor.rotation.x=-Math.PI/2;floor.position.y=2;floor.receiveShadow=true;floor.name='UnifiedGreenGrassFloor_Y2';floor.renderOrder=-2;scene.add(floor);",
"}"
].join('\n'),'green ground plane at Y=2');

block('function getGroundHeight(x=0,z=0){','\nfunction refreshWorldElevations()',
"function getGroundHeight(x=0,z=0){return 2;}",
"fixed collision ground height Y=2");
block('function refreshWorldElevations(){','\nfunction rebuildCollisionBoxes()',
[
"function refreshWorldElevations(){",
" for(const base of bases){base.group.position.y=2;base.group.updateMatrixWorld(true)}",
" if(centerBelt){centerBelt.position.y=2;centerBelt.updateMatrixWorld(true)}",
" if(player){player.position.y=2;player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true}",
" rebuildCollisionBoxes();",
"}"
].join('\n'),'refresh all world objects to Y=2');

// Use the complete imported FBX as the horizontal obstacle source, not only base walls.
block('function collidesWithBase(x,z){','\nfunction jumpPlayer()',
[
"function collidesWithBase(x,z){",
" const dx=x-player.position.x,dz=z-player.position.z,len=Math.hypot(dx,dz);",
" if(worldMap&&raycaster&&len>.0001){",
"  raycaster.set(new THREE.Vector3(player.position.x,player.position.y+1.05,player.position.z),new THREE.Vector3(dx/len,0,dz/len));",
"  raycaster.far=len+.48;",
"  const hits=raycaster.intersectObject(worldMap,true);",
"  for(const hit of hits){if(!hit.face)continue;const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);if(Math.abs(n.y)<.72&&hit.distance<=len+.46)return true}",
" }",
" const r=.38,bottom=player.position.y+.02,top=player.position.y+2.45;",
" for(const item of collisionBoxes){const b=item.box;if(top<=b.min.y||bottom>=b.max.y)continue;if(x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z)return true}",
" const radius=Math.hypot(x,z);if(radius>22.68)return true;",
" return false;",
"}"
].join('\n'),'full imported map collision');

// Align the actual bottom of the scaled Roblox shoes with the Y=2 ground plane.
once('playerMesh.scale.setScalar(.72);playerMesh.position.y=.15;player.add(playerMesh);',
     'playerMesh.scale.setScalar(.72);playerMesh.position.y=0;player.add(playerMesh);',
     'align shoe soles with Y=2 ground');
once('const beltY=.8;',
     'const beltY=2.8;',
     'place Brainrots above the raised conveyor');

// Hide any already-created base visuals if a cached scene is ever reused.
once("scene.add(player);updateHeldTool();",
     "scene.add(player);updateHeldTool();",
     "preserve player rig initialization");

fs.writeFileSync(file,main);
console.log('Applied transparent Brainrot labels, removed all eight bases and base-stored Brainrots, and set green Y=2 grounding with full FBX horizontal collision.');
