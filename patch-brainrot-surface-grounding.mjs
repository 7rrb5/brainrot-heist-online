import fs from 'node:fs';
const path = 'src/main.js';
let source = fs.readFileSync(path, 'utf8');
const start = 'function updateBrainrots(';
const a = source.indexOf(start);
const b = source.indexOf('\nfunction eventStart(', a + start.length);
if (a < 0 || b < 0) throw new Error('Could not locate updateBrainrots boundaries');
if (source.includes('function updateBrainrotsBeforeSurfaceGrounding(')) throw new Error('Brainrot surface grounding already applied');
const original = source.slice(a, b).replace(start, 'function updateBrainrotsBeforeSurfaceGrounding(');
const wrapper = `
function updateBrainrots(now,dt=1/60){
  updateBrainrotsBeforeSurfaceGrounding(now,dt);
  if(!worldMap || typeof getGroundHeight !== 'function') return;
  for(const brainrot of brainrots){
    if(!brainrot || !brainrot.group || brainrot.source === 'carried' || brainrot.source === 'gone') continue;
    const group = brainrot.group;
    const referenceY = Number.isFinite(group.userData.groundReferenceY) ? group.userData.groundReferenceY : 2;\n    const floorY = getGroundHeight(group.position.x, group.position.z, referenceY);
    if(!Number.isFinite(floorY)) continue;
    group.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(group);
    if(bounds.isEmpty() || !Number.isFinite(bounds.min.y)) continue;
    group.userData.groundReferenceY = floorY;\n    const correction = floorY + 0.035 - bounds.min.y;
    if(Number.isFinite(correction) && Math.abs(correction) < 100){
      group.position.y += correction;
      group.updateMatrixWorld(true);
    }
  }
}
`;
source = source.slice(0, a) + original + '\n' + wrapper + source.slice(b);
fs.writeFileSync(path, source);
console.log('Applied dynamic Brainrot-to-original-FBX surface grounding.');
