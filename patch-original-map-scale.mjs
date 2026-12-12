import fs from 'node:fs';

const file='src/main.js';
let main=fs.readFileSync(file,'utf8');
function replaceOnce(from,to,label){
  if(!main.includes(from)) throw new Error('Missing expected source for '+label);
  main=main.replace(from,to);
}
function replaceBlock(start,end,replacement,label){
  const a=main.indexOf(start), b=main.indexOf(end,a+start.length);
  if(a<0||b<0) throw new Error('Missing source block '+label);
  main=main.slice(0,a)+replacement+'\n'+main.slice(b);
}

// The library FBX is byte-for-byte identical to the original FBX inside the source archive.
// Preserve its embedded material colors; only improve display color management and scene lighting.
replaceOnce(
  "scene=new THREE.Scene();scene.background=new THREE.Color(0xa8d6d0);scene.fog=new THREE.Fog(0xa8d6d0,110,880);",
  "scene=new THREE.Scene();scene.background=new THREE.Color(0x8fd0f2);scene.fog=new THREE.Fog(0x8fd0f2,220,1200);",
  "daylight sky and lighter fog"
);
replaceOnce(
  "renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;",
  "renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1;",
  "preserve original FBX material colors"
);

// Shrink the actual imported original map to 30% of its current normalized size.
replaceOnce("const finalScale=normalization*.6;","const finalScale=normalization*.18;","30 percent original map scale");

// Keep a consistent grass floor underneath the reduced map.
replaceOnce("new THREE.PlaneGeometry(192,192)","new THREE.PlaneGeometry(57.6,57.6)","scaled grass floor");
replaceOnce("new THREE.CylinderGeometry(87,87,1,64,1,true)","new THREE.CylinderGeometry(26.1,26.1,1,64,1,true)","scaled grass boundary");

// Remove the extra house shells introduced by previous patches. The imported FBX remains the
// sole source of visible buildings; these groups retain only gameplay anchors, laser gates and pads.
const bases = [
"function buildBases(){",
" const colors=[0x63c8b0,0x63a5d8,0xe6a35d,0xb58be4,0xd77d82,0x92bd63,0x64a4a6,0xd1b75e];",
" const pedestalGe=sharedCylinderGeometry(1.15,1.35,.55,16),ringGe=sharedTorusGeometry(1.25,.07,8,24);",
" for(let i=0;i<8;i++){",
"  const angle=(Math.PI*2*i/8)-Math.PI/2;const rawX=Math.cos(angle)*66,rawZ=Math.sin(angle)*66;const x=rawX*.18,z=rawZ*.18;",
"  basePositions.push(new THREE.Vector3(x,0,z));",
"  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-angle-Math.PI/2;g.scale.setScalar(.18);",
"  const gateMat=new THREE.MeshBasicMaterial({color:0x58ffe0,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide});",
"  const gate=new THREE.Mesh(sharedBoxGeometry(18,5,.18),gateMat);gate.position.set(0,2.7,10);gate.scale.y=1/.18;gate.name='laser-gate';gate.userData.gateBarrier=true;g.add(gate);",
"  const name=makeTextSprite(i===save.base?'قاعدتك':'قاعدة '+(i+1),colors[i]);name.position.set(0,10,0);name.scale.set(9,2.2,1);g.add(name);",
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
replaceBlock('function buildBases(){','\nfunction seedNpcBases',bases,'remove generated house shells; keep original map houses and base gameplay');

// Scale belt width/length and base anchors to match the map; retain belt height so Brainrots remain visible.
replaceOnce("centerBelt.scale.set(.6,1,.6);","centerBelt.scale.set(.18,1,.18);","30 percent conveyor scale");
replaceOnce("const x=(Math.random()-.5)*3.48,z=-27+Math.random()*2.4;","const x=(Math.random()-.5)*1.044,z=-8.1+Math.random()*.72;","Brainrot spawn position on reduced belt");
replaceOnce("if(radius>75.6){const f=75.6/radius;","if(radius>22.68){const f=22.68/radius;","30 percent world boundary");
replaceOnce("if(b.group.position.z>20.4){scene.remove(b.group);b.source='gone'}","if(b.group.position.z>6.12){scene.remove(b.group);b.source='gone'}","reduced belt endpoint");

// Preserve the imported FBX material colors and textures; avoid global recoloring.
replaceOnce(
  "m.side=THREE.DoubleSide})}});",
  "m.side=THREE.DoubleSide;m.needsUpdate=true})}});",
  "retain FBX materials without overriding their source colors"
);

fs.writeFileSync(file,main);
console.log('Applied 30% original FBX map scale, removed generated house shells, preserved original FBX houses/materials, and resized the gameplay anchors and conveyor.');
