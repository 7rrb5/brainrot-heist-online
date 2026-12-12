import fs from 'node:fs';
const path='src/main.js';
let main=fs.readFileSync(path,'utf8');
function replaceBlock(source,start,end,replacement,label){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 if(a<0||b<0)throw new Error('Missing '+label);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
if(!main.includes('let replacementGrassFloor=null;')){
 main=main.replace('let player,playerMesh,playerShadow,heldTool,worldMap,centerBelt,spawnGroup,playerRig=null,worldMapBounds=null;','let replacementGrassFloor=null;\nlet player,playerMesh,playerShadow,heldTool,worldMap,centerBelt,spawnGroup,playerRig=null,worldMapBounds=null;');
}
const floorLogic=[
'   // Remove only the broad, flat, dark mesh at the very bottom of the imported FBX.',
'   // Buildings, walls, props and all other original meshes remain untouched.',
'   if(flat&&broad&&atBottom&&looksLikeFloor){o.visible=false;return;}',
'   o.castShadow=false;o.receiveShadow=true;o.frustumCulled=true;'
].join('\n');
const oldFloor='   /* Keep every original FBX mesh visible, including its original floor and materials. */\n   o.castShadow=false;o.receiveShadow=true;o.frustumCulled=true;';
if(!main.includes(oldFloor))throw new Error('Could not locate original FBX floor visibility block');
main=main.replace(oldFloor,floorLogic);
const ground=[
'function getGroundHeight(x=0,z=0,referenceY=null){',
' if(replacementGrassFloor)return replacementGrassFloor.position.y+.045;',
' return Number.isFinite(referenceY)?referenceY:(player?.userData?.lastSafeGroundY??2.29);',
'}'
].join('\n');
main=replaceBlock(main,'function getGroundHeight(x=0,z=0){','\nfunction refreshWorldElevations()',ground,'grass ground height');
const oldAdd='  fbx.position.y=2-scaledBounds.min.y;\n  fbx.updateMatrixWorld(true);scene.add(fbx);worldMap=fbx;worldMapBounds=new THREE.Box3().setFromObject(fbx);';
const newAdd=[
'  fbx.position.y=2-scaledBounds.min.y;',
'  // Replace the removed black FBX floor with one grass surface at its former top height.',
'  replacementGrassFloor=new THREE.Mesh(',
'   new THREE.PlaneGeometry(scaledSize.x*1.02,scaledSize.z*1.02),',
'   new THREE.MeshStandardMaterial({color:0x4f9844,roughness:.96,metalness:0})',
'  );',
"  replacementGrassFloor.name='ReplacementGrassFloor';",
'  replacementGrassFloor.rotation.x=-Math.PI/2;',
'  replacementGrassFloor.position.set(0,2.245,0);',
'  replacementGrassFloor.receiveShadow=true;',
'  replacementGrassFloor.castShadow=false;',
'  scene.add(replacementGrassFloor);',
'  fbx.updateMatrixWorld(true);scene.add(fbx);worldMap=fbx;worldMapBounds=new THREE.Box3().setFromObject(fbx);'
].join('\n');
if(!main.includes(oldAdd))throw new Error('Could not locate FBX placement block');
main=main.replace(oldAdd,newAdd);
fs.writeFileSync(path,main);
console.log('Removed the bottom black FBX floor mesh and installed a grass replacement surface; preserved all other FBX meshes.');
