"use strict";
function kit(T){
 const box=new T.BoxGeometry(),peg=new T.CylinderGeometry(.5,.5,1,12),ball=new T.SphereGeometry(.5,10,7),leaf=new T.DodecahedronGeometry(.53);
 const rim=new T.BoxGeometry(1,1,1,3,3,3);
 const a=rim.attributes.position,n=rim.attributes.normal,v=new T.Vector3(),u=new T.Vector3();
 for(let j=0;j<a.count;j++){
  v.fromBufferAttribute(a,j);u.copy(v).clampScalar(-.42,.42);v.sub(u).normalize();u.addScaledVector(v,.08);
  a.setXYZ(j,u.x,u.y,u.z);n.setXYZ(j,v.x,v.y,v.z)
 }
 const plastic=new T.MeshStandardMaterial({roughness:.42,metalness:.03}),lit=new T.MeshBasicMaterial();
 const glass=new T.MeshStandardMaterial({color:0x76b6c7,roughness:.1,opacity:.22,transparent:true,depthWrite:false});
 const dummy=new T.Object3D(),tone=new T.Color(),all=[box,peg,ball,leaf,rim];
 function batch(root,animated=false,capacity=512){
  const pool=new Map();
  function put(x,y,z,w,h,d,c,g=box,rx=0,ry=0,rz=0,mat=plastic){
   const id=g.id+'/'+mat.id;
   let b=pool.get(id);if(!b){b={g,mat,list:[],i:0};pool.set(id,b)}
   dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,"YXZ");dummy.scale.set(w,h,d);dummy.updateMatrix();
   const color=tone.set(c);
   if(b.mesh){
    if(b.i>=b.mesh.instanceMatrix.count)throw Error('Instancing capacity');
    b.mesh.setMatrixAt(b.i,dummy.matrix);b.mesh.setColorAt(b.i++,color)
   }else b.list.push([dummy.matrix.clone(),color.clone()])
  }
  function flush(){
   for(const b of pool.values()){
    if(!b.mesh){
     const mesh=b.mesh=new T.InstancedMesh(b.g,b.mat,animated?Math.max(128,b.list.length*2,capacity):b.list.length);
     if(animated){mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)}
     for(const [m,c] of b.list){mesh.setMatrixAt(b.i,m);mesh.setColorAt(b.i++,c)}
     mesh.castShadow=b.mat===plastic;mesh.receiveShadow=mesh.castShadow;
     root.add(mesh);b.list.length=0
    }
    b.mesh.count=b.i;b.i=0;b.mesh.instanceMatrix.needsUpdate=true;b.mesh.instanceColor.needsUpdate=true
   }
  }
  return {put,flush,pool}
 }
 return {batch,box,peg,ball,leaf,rim,lit,plastic,glass,dispose(){for(const v of [...all,plastic,lit,glass])v.dispose()}}
}

// Jaringan A* mengikuti batas fisik ruangan dan pintu.
function footpaths(walls,doors){
 function free(x,z,r=.32,staticOnly=false){
  const rest=z< -23.1+r&&x>=7.2+r&&x<=13.78-r&&z>=-29.66+r;
  if(!rest&&(Math.abs(x)>18.36-r||z< -23.1+r||z>12.77-r))return false;
  if(z< -23.1+r && z> -23.78-r && Math.abs(x-10.5)>1.3-r)return false;
  for(const w of walls)if(Math.abs(x-w.x)<r+w.w&&Math.abs(z-w.z)<r+w.d)return false;
  if(!staticOnly)for(const g of doors){
   const cross=Math.abs(g.side?x-g.x:z-g.z),along=Math.abs(g.side?z-g.z:x-g.x);
   if(cross<r+.14&&along<r+g.span&&along+r>g.span*g.travel)return false
  }
  return true
 }
 const W=161,H=181,ix=(x,z)=>Math.round((z+31)*4)*W+Math.round((x+20)*4);
 const pos=i=>({x:(i%W)/4-20,z:Math.floor(i/W)/4-31});
 const grid=new Uint8Array(W*H);
 for(let i=0;i<grid.length;i++){const {x,z}=pos(i);grid[i]=+free(x,z,.32,true)}
 function closest(x,z){
  let i=ix(x,z);if(Math.abs(x)<20&&z>=-31&&z<=13&&grid[i])return i;
  let m=Infinity,b=-1;
  for(let k=0;k<grid.length;k++)if(grid[k]){
   const q=pos(k),d=(q.x-x)**2+(q.z-z)**2;
   if(d<m){m=d;b=k}
  }
  return b
 }
 function route(a,b){
  const start=closest(a.x,a.z),end=closest(b.x,b.z);
  const open=[start],parents=new Int32Array(grid.length),closed=new Uint8Array(grid.length),dist=new Float64Array(grid.length).fill(Infinity),score=dist.slice();
  dist[start]=0;score[start]=0;
  while(open.length){
   let j=0;
   for(let k=1;k<open.length;k++)if(score[open[k]]<score[open[j]])j=k;
   const i=open[j];open[j]=open[open.length-1];open.pop();
   if(closed[i])continue;
   closed[i]=1;
   if(i===end){
    const rev=[pos(i)];let prev=0;
    for(let k=i;k!==start;k=parents[k]){
     if(prev&&prev!==k-parents[k])rev.push(pos(k));
     prev=k-parents[k]
    }
    return rev.reverse()
   }
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
    const n=i+dz*W+dx;
    if(closed[n]||!grid[n]||!grid[i+dz*W]||!grid[i+dx])continue;
    const d=dist[i]+(dz&&dx?1.414:1);
    if(d+1e-8>=dist[n])continue;
    const v=pos(n),q=pos(end);
    dist[n]=d;score[n]=d+Math.hypot(q.x-v.x,q.z-v.z)*4;parents[n]=i;open.push(n)
   }
  }
  return []
 }
 return {route,free,doors,walls}
}
