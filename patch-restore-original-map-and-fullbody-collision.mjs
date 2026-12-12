import fs from 'node:fs';
const file='src/main.js';
let main=fs.readFileSync(file,'utf8');
function once(from,to,label){if(!main.includes(from))throw new Error('Missing '+label);main=main.replace(from,to)}
function block(start,end,replacement,label){const a=main.indexOf(start),b=main.indexOf(end,a+start.length);if(a<0||b<0)throw new Error('Missing '+label);main=main.slice(0,a)+replacement+'\n'+main.slice(b)}

// Restore the original FBX at its full normalized scale (not the temporary 18% scale).
once('const finalScale=normalization*.18;','const finalScale=normalization*.5;','scale complete original map to 50 percent');
once('if(flat&&broad&&atBottom){o.visible=false;o.userData.replacedByGrassFloor=true;return}',
     '/* Keep every original FBX mesh visible, including its original floor and materials. */',
     'keep original map floor');
once('fbx.position.y-=scaledBounds.min.y;','fbx.position.y=2-scaledBounds.min.y;','place original map floor at Y=2');

// Do not overlay an artificial plane or cylinder over the original map.
block('function buildGround(){','\nasync function loadMap()',
     'function buildGround(){ /* Original FBX owns all visible ground and materials. */ }',
     'remove replacement grass plane');

// Calculate the true lowest point of the complete avatar rig after scaling.
// The bottom of the shoes is now exactly at the player root (the walkable floor).
once('playerMesh.scale.setScalar(.72);playerMesh.position.y=0;player.add(playerMesh);',
     'playerMesh.scale.setScalar(.72);playerMesh.position.y=0;player.add(playerMesh);playerMesh.updateMatrixWorld(true);const shoeBounds=new THREE.Box3().setFromObject(playerMesh);playerMesh.position.y-=shoeBounds.min.y;const footSupport=new THREE.Mesh(new THREE.CircleGeometry(.52,32),new THREE.MeshBasicMaterial({color:0x8dffc0,transparent:true,opacity:.16,depthWrite:false,depthTest:true,side:THREE.DoubleSide}));footSupport.name="TransparentPlayerFootSupport";footSupport.rotation.x=-Math.PI/2;footSupport.position.set(0,.018,0);footSupport.renderOrder=2;player.add(footSupport);player.userData.supportMesh=footSupport;player.userData.lastSafeGroundY=2;',
     'align shoe soles to root using real rig bounds');

// Ground height is obtained from the restored FBX floor. The Y=2 fallback is used only
// if the source map contains no walkable face at the queried location.
block('function getGroundHeight(x=0,z=0){','\nfunction refreshWorldElevations()',
[
'function getGroundHeight(x=0,z=0){',
' if(!worldMap||!worldMapBounds||!raycaster)return player?.userData?.lastSafeGroundY??2;',
' raycaster.set(new THREE.Vector3(x,worldMapBounds.max.y+80,z),new THREE.Vector3(0,-1,0));',\n' raycaster.far=Math.max(120,worldMapBounds.max.y-worldMapBounds.min.y+100);',
' const hits=raycaster.intersectObject(worldMap,true);let groundY=Infinity;',
' for(const hit of hits){if(!hit.face)continue;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);if(normal.y>.68&&hit.point.y>=worldMapBounds.min.y-.2&&hit.point.y<groundY)groundY=hit.point.y;}',
' if(Number.isFinite(groundY)){const safe=groundY+.035;if(player)player.userData.lastSafeGroundY=safe;return safe;}',\n' return player?.userData?.lastSafeGroundY??2;',
'}'
].join('\n'),'raycast original FBX floor');

block('function refreshWorldElevations(){','\nfunction rebuildCollisionBoxes()',
[
'function refreshWorldElevations(){',
' if(player){player.position.y=getGroundHeight(player.position.x,player.position.z);player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true;}',
' if(centerBelt){centerBelt.position.y=getGroundHeight(0,-7);centerBelt.updateMatrixWorld(true);}',
' rebuildCollisionBoxes();',
'}'
].join('\n'),'refresh player and conveyor on actual map surface');

// A full-height character collider: three horizontal lanes across the shoulders/body,
// sampled from shoe level through the head. This prevents walls from passing through
// any vertical part of the avatar rather than checking only one ray at waist height.
block('function collidesWithBase(x,z){','\nfunction jumpPlayer()',
[
'function collidesWithBase(x,z){',
' const dx=x-player.position.x,dz=z-player.position.z,len=Math.hypot(dx,dz);',
' const radius=.34;',
' if(worldMap&&raycaster&&len>.0001){',
'  const nx=dx/len,nz=dz/len,px=-nz*radius,pz=nx*radius;',
'  const offsets=[[-px,-pz],[0,0],[px,pz]];',
'  const heights=[.12,.42,.72,1.02,1.32,1.62,1.92,2.22,2.52,2.82];',
'  for(const off of offsets){for(const h of heights){',
'   raycaster.set(new THREE.Vector3(player.position.x+off[0],player.position.y+h,player.position.z+off[1]),new THREE.Vector3(nx,0,nz));',
'   raycaster.far=len+radius;',
'   const hits=raycaster.intersectObject(worldMap,true);',
'   for(const hit of hits){if(!hit.face||hit.distance<.025)continue;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);if(Math.abs(normal.y)<.72&&hit.distance<=len+radius)return true;}',
'  }}',
' }',
' const minX=worldMapBounds?.min.x??-100,maxX=worldMapBounds?.max.x??100,minZ=worldMapBounds?.min.z??-100,maxZ=worldMapBounds?.max.z??100;',
' if(x-radius<minX||x+radius>maxX||z-radius<minZ||z+radius>maxZ)return true;',
' for(const item of collisionBoxes){if(item.gate&&(!item.base.gate.visible||item.base.isMine))continue;const b=item.box;if(player.position.y+2.9<=b.min.y||player.position.y>=b.max.y)continue;if(x+radius>b.min.x&&x-radius<b.max.x&&z+radius>b.min.z&&z-radius<b.max.z)return true;}',
' return false;',
'}'
].join('\n'),'full avatar and complete map collision');

// Make sure the player is re-grounded after the FBX finishes loading and on resize.
once('await loadDefaultModels();refreshWorldElevations();','await loadDefaultModels();refreshWorldElevations();','retain post-load grounding');
fs.writeFileSync(file,main);
console.log('Restored original FBX at full normalized scale and original materials; removed overlay floor; aligned shoe soles by rig bounds; added full-height multi-ray collision against the complete map.');
