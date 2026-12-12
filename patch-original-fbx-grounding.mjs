import fs from 'node:fs';
const path='src/main.js';
let main=fs.readFileSync(path,'utf8');
function replaceBlock(source,start,end,replacement,label){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 if(a<0||b<0)throw new Error('Missing '+label);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
const ground = `function getGroundHeight(x=0,z=0,referenceY=null){
 if(!worldMap||!worldMapBounds||!raycaster)return Number.isFinite(referenceY)?referenceY:(player?.userData?.lastSafeGroundY??2.29);
 const safeY=Number.isFinite(referenceY)?referenceY:(Number.isFinite(player?.userData?.lastSafeGroundY)?player.userData.lastSafeGroundY:2);
 raycaster.set(new THREE.Vector3(x,worldMapBounds.max.y+80,z),new THREE.Vector3(0,-1,0));
 raycaster.near=0;raycaster.far=Math.max(160,worldMapBounds.max.y-worldMapBounds.min.y+120);
 const hits=raycaster.intersectObject(worldMap,true);
 let chosen=null,bestDistance=Infinity,backup=null,backupDistance=Infinity;
 for(const hit of hits){
  if(!hit.face||!Number.isFinite(hit.point.y))continue;
  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  if(normal.y<.72)continue;
  const distance=Math.abs(hit.point.y-safeY);
  if(distance<=8&&distance<backupDistance){backupDistance=distance;backup=hit.point.y}
  // Do not select the underside of the black floor when the top face is above it.
  // A valid support surface may be slightly below the previous feet height due to the sole offset.
  if(hit.point.y<safeY-.10)continue;
  if(distance<bestDistance){bestDistance=distance;chosen=hit.point.y}
 }
 if(chosen===null)chosen=backup;
 if(chosen!==null&&Number.isFinite(chosen)){
  const y=chosen+.045;
  if(player&&player.userData.isGrounded&&referenceY===null)player.userData.lastSafeGroundY=y;
  return y;
 }
 return safeY;
}`;
main=replaceBlock(main,'function getGroundHeight(x=0,z=0){','\nfunction refreshWorldElevations()',ground,'FBX walkable surface selection');
const landingOld='if(player.position.y<=landing){player.position.y=landing;u.jumpV=0;u.isGrounded=true}';
const landingNew='if(player.position.y<=landing){player.position.y=landing;u.jumpV=0;u.isGrounded=true;u.lastSafeGroundY=landing}';
if(main.includes(landingOld))main=main.replace(landingOld,landingNew);
const refreshOld='if(player){player.position.y=getGroundHeight(player.position.x,player.position.z);player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true;}';
const refreshNew='if(player){const floor=getGroundHeight(player.position.x,player.position.z,2);player.position.y=floor;player.userData.lastSafeGroundY=floor;player.userData.isGrounded=true;player.userData.jumpV=0;player.isGrounded=true;}';
if(main.includes(refreshOld))main=main.replace(refreshOld,refreshNew);
fs.writeFileSync(path,main);
console.log('Applied top-face FBX grounding; rejects the black floor underside.');
