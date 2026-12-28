/* Penggabungan geometri lokal dan pengaturan resolusi WebGL.
   Geometri bertekstur dan sendi yang bergerak dipertahankan terpisah. */
function batchFixedParts(root, T) {
  // Gunakan koordinat setiap sendi. Semua mesh anak pada bagian ini kaku
  // terhadap induknya, termasuk saat kepala dan kaki bergerak.
  const nodes = [];
  root.traverse(node => { if (node.isGroup) nodes.push(node) });
  for (const node of nodes) {
    const groups = new Map();
    for (const child of node.children) {
      const m = child.material;
      if (!child.isMesh || child.isInstancedMesh || !m || Array.isArray(m) ||
          m.map || m.transparent || (!m.isMeshPhongMaterial && !m.isMeshBasicMaterial)) continue;
      const key = [m.type, m.shininess, m.specular?.getHex()].join('/');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(child);
    }
    for (const set of groups.values()) {
      if (set.length < 2) continue;
      let count = 0, elements = 0;
      for (const {geometry:g} of set) {
        count += g.attributes.position.count;
        elements += g.index?.count ?? g.attributes.position.count;
      }
      const pos = new Float32Array(3*count), col = new Float32Array(3*count);
      const normal = new Float32Array(3*count);
      const index = count>65535 ? new Uint32Array(elements) : new Uint16Array(elements);
      const v = new T.Vector3(), mat = new T.Matrix3();
      let vertex = 0, ix = 0;
      for (const part of set) {
        part.updateMatrix();
        mat.getNormalMatrix(part.matrix);
        const g = part.geometry, attr = g.attributes;
        const len = attr.position.count;
        for (let i = 0; i < len; i++) {
          const dst = (vertex+i)*3;
          v.fromBufferAttribute(attr.position,i).applyMatrix4(part.matrix).toArray(pos,dst);
          v.fromBufferAttribute(attr.normal,i).applyNormalMatrix(mat).toArray(normal,dst);
          part.material.color.toArray(col,dst);
        }
        const n = g.index?.count ?? len;
        for (let i = 0; i < n; i++) index[ix++] = vertex + (g.index ? g.index.getX(i) : i);
        vertex += len;
        node.remove(part);
      }
      const geometry = new T.BufferGeometry();
      geometry.setIndex(new T.BufferAttribute(index,1));
      geometry.setAttribute('position',new T.BufferAttribute(pos,3));
      geometry.setAttribute('color',new T.BufferAttribute(col,3));
      geometry.setAttribute('normal',new T.BufferAttribute(normal,3));
      const material = set[0].material.clone();
      material.vertexColors = true;
      material.color.set(0xffffff);
      const mesh = new T.Mesh(geometry,material);
      mesh.matrixAutoUpdate = false;
      node.add(mesh);
    }
  }
}

// Laju gambar mengikuti refresh peramban. Resolusi turun bertahap hanya
// setelah frame lambat berulang. Pengaturan ini tidak menyentuh foto atau XAI.
function adaptiveSurface(renderer, camera) {
  const canvas=renderer.domElement;
  canvas.style.width='100%';
  canvas.style.height='100%';
  let width=0, height=0, factor=1, scale=0;
  let start=0, frames=0, late=0, smooth=0;
  function apply(){
    const maxPixels=width<720?800000:2100000;
    const native=Math.min(devicePixelRatio||1,1.4,Math.sqrt(maxPixels/(width*height)));
    const next=Math.max(.36,native*factor);
    if(width!==canvas.width/scale || height!==canvas.height/scale || scale!==next) {
      scale=next;
      renderer.setDrawingBufferSize(width,height,scale);
    }
  }
  function reset(){
    start=frames=late=smooth=0;
  }
  function resize(){
    width=Math.max(1,innerWidth);height=Math.max(1,innerHeight);
    camera.aspect=width/height;camera.updateProjectionMatrix();
    reset();apply();
  }
  function sample(time, gap) {
    if(!start){start=time;return}
    frames++;
    if(gap>26)late++;
    if(time-start<1700)return;
    const prior=factor;
    if(late/frames>.27) {
      factor=Math.max(.62,factor-.13);
      smooth=0;
    } else if(late/frames<.04 && (time-start)/frames<19) {
      if(++smooth>=4){factor=Math.min(1,factor+.065);smooth=0}
    } else smooth=0;
    if(prior!==factor)apply();
    frames=late=0;start=time;
  }
  return {resize,sample,reset};
}
