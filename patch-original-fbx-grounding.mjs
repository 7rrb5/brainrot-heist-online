import fs from 'node:fs';
const path='src/main.js';
let main=fs.readFileSync(path,'utf8');
function replaceBlock(source,start,end,replacement,label){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 if(a<0||b<0)throw new Error('Missing '+label);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
function once(from,to,label){
 if(!main.includes(from))throw new Error('Missing '+label);
 main=main.replace(from,to);
}

// Ground only against the original imported FBX. Select the walkable surface
// nearest the last known valid ground height, not the lowest overlapping face.
const ground=[
"function getGroundHeight(x=0,z=0){",
" if(!worldMap||!worldMapBounds||!raycaster)return player?.userData?.lastSafeGroundY??2;",
" const safeY=Number.isFinite(player?.userData?.lastSafeGroundY)?player.userData.lastSafeGroundY:2;",
" raycaster.set(new THREE.Vector3(x,worldMapBounds.max.y+80,z),new THREE.Vector3(0,-1,0));",
" raycaster.near=0;raycaster.far=Math.max(160,worldMapBounds.max.y-worldMapBounds.min.y+120);",
" const hits=raycaster.intersectObject(worldMap,true);let chosen=null,bestDistance=Infinity;",
" for(const hit of hits){",
"  if(!hit.face||!Number.isFinite(hit.point.y))continue;",
"  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);",
"  if(normal.y<.72)continue;",
"  const distance=Math.abs(hit.point.y-safeY);",
"  if(distance<bestDistance){bestDistance=distance;chosen=hit.point.y}",
" }",
" // Ignore distant basement/underside surfaces. Keep the last valid FBX floor",
" // rather than snapping the avatar into a lower overlapping layer.",
" if(chosen!==null&&bestDistance<=8){const y=chosen+.045;if(player&&player.userData.isGrounded)player.userData.lastSafeGroundY=y;return y}",
" return safeY;",
"}"
].join('\n');
main=replaceBlock(main,'function getGroundHeight(x=0,z=0){','\nfunction refreshWorldElevations()',ground,'FBX walkable surface selection');

// Preserve the last valid surface on landing so a later raycast cannot select
// an overlapping lower mesh in the imported map.
const landingOld='if(player.position.y<=landing){player.position.y=landing;u.jumpV=0;u.isGrounded=true}';
const landingNew='if(player.position.y<=landing){player.position.y=landing;u.jumpV=0;u.isGrounded=true;u.lastSafeGroundY=landing}';
if(main.includes(landingOld))main=main.replace(landingOld,landingNew);

// Explicitly initialize the grounded reference from the imported map once loaded.
const refreshOld='if(player){player.position.y=getGroundHeight(player.position.x,player.position.z);player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true;}';
const refreshNew='if(player){const floor=getGroundHeight(player.position.x,player.position.z);player.position.y=floor;player.userData.lastSafeGroundY=floor;player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true;}';
if(main.includes(refreshOld))main=main.replace(refreshOld,refreshNew);

fs.writeFileSync(path,main);
console.log('Applied targeted original-FBX grounding fix; no extra floor or map/design changes.');
