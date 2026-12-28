"use strict";
function floorGuide(root,choose){
 const mini=document.createElement('canvas');mini.width=400;mini.height=356;mini.id='radar';mini.hidden=true;
 mini.setAttribute('aria-label','Minimap Leon, klik untuk denah');root.append(mini);mini.onclick=()=>labConsole.open('floor');
 let selected=-1,over=-1,iso=false,last=-1,path=[],prev='',big=null,spots=[];
 const sorted=rooms.map((r,i)=>i).sort((a,b)=>rooms[a][0]-rooms[b][0]);
 const dest=i=>({x:rooms[i][6],z:rooms[i][7]});
 function html(webgl){
  return (webgl?'<div class="views"><button id="above">Atas</button><button id="slant">Isometrik</button><span>◆ Leon　● Personel　+ Alat</span></div><canvas id="plan" width="860" height="735"></canvas><p id="planCaption">Pilih nomor untuk memfokuskan kamera. Jalur tampil di minimap.</p>':'')+
   '<div class="floorGrid">'+sorted.map(i=>`<button data-zone="${i}" style="--tone:${i===selected?'#ffb05d':'#9adbea'}"><b>${rooms[i][0]}</b>${rooms[i][1]}</button>`).join('')+'</div>'
 }
 function paint(c,s,slant,t){
  const a=c.getContext('2d'),small=c===mini,W=c.width,H=c.height;
  const outdoors=Math.abs(s.player.x)>18.9||s.player.z>13||s.player.z< -30;
  const pt=(x,z)=>outdoors?[W*(.5+x/82),H*(.5+(z+5)/82)]:slant?[W*(.5+(x-z-8)/88),H*(.5+(x+z+8)/99)]:[W*(.5+x/40),H*(.5+(z+8)/48)];
  function rect(x,z,w,d,col){
   a.fillStyle=col;a.beginPath();
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])a.lineTo(...pt(x+u*w/2,z+v*d/2));a.closePath();a.fill()
  }
  function dot(x,z,r,color){a.fillStyle=color;a.beginPath();a.arc(...pt(x,z),r,0,7);a.fill()}
  a.fillStyle='#050d13';a.fillRect(0,0,W,H);rect(0,-6.6,37.2,33.65,'#213443');
  for(const [i,r] of rooms.entries())rect(r[2],r[3],i===10?3.2:5.82,i===10?10.2:5.37,over===i||selected===i?'#864330':'#11222f');
  for(const w of s.blockers)rect(w.x,w.z,w.w*2,w.d*2,w.h>2.98?'#8b9fa8':'#3f5364');
  for(const d of s.doors)for(const f of [-1,1]){
   const a=f*d.span*(.5+d.travel);
   rect(d.x+(d.side?0:a),d.z+(d.side?a:0),d.side?.28:d.span,d.side?d.span:.28,d.travel>.68?'#5df5bb':'#ff634e')
  }
  if(!small)for(const q of s.picks){
   const {x,z}=q.position;rect(x,z,.5,.12,'#7abbe3');rect(x,z,.12,.5,'#7abbe3')
  }
  const g=s.game;
  if(g){
   rect(0,12.6,4.4,.42,g.gate.open?'#36ffe4':'#ef4736');
   rect(10.48,-26.54,6.98,6.2,'#263c45');
   for(const car of g.fleet)dot(car.x,car.z,small?4:7,'#6a99ff')
  }
  if(selected>=0){
   const p=s.player,key=selected+':'+Math.round(p.x*2)+':'+Math.round(p.z*2);
   if(key!==prev){path=s.nav.route(p,dest(selected));prev=key}
   a.strokeStyle='#ffe091';a.lineWidth=small?3:5;a.beginPath();a.moveTo(...pt(p.x,p.z));
   for(const q of path)a.lineTo(...pt(q.x,q.z));a.stroke()
  }
  if(outdoors)for(const w of s.game.actors)if(w.zed&&!w.dead)dot(w.pos.x,w.pos.z,small?3:5,'#fa5946');
  if(!small)spots=[];
  for(const [i,r] of rooms.entries()){
   const [x,y]=pt(r[2],r[3]-(i===10?0:1.21));
   if(!small)spots.push({i,x,y});
   const lit=i===selected||i===over;
   a.fillStyle=lit?'#fbad58':'#09141f';a.fillRect(x-(small?11:18),y-(small?9:15),small?22:36,small?18:30);
   a.textAlign='center';a.fillStyle=lit?'#09131d':'#eff6fe';a.font='bold '+(small?15:22)+'px monospace';a.fillText(r[0],x,y+(small?5:8))
  }
  for(const w of [...s.people,s.sim.guide,...s.posts])if(!w.dead)dot(w.x,w.z,small?3:5,'#ffb965');
  dot(s.player.x,s.player.z,small?9:13,'#062c32');dot(s.player.x,s.player.z,small?6:9,'#46fbe1');
  if(!small&&over>=0)$('planCaption').textContent=rooms[over][0]+'  /  '+rooms[over][1]
 }
 function bind(drawer,site,lite){
  if(!site||lite)return;
  big=$('plan');over=-1;
  const draw=()=>paint(big,site,iso,0);
  const nearest=e=>{
   const b=big.getBoundingClientRect(),x=(e.clientX-b.left)*big.width/b.width,y=(e.clientY-b.top)*big.height/b.height;
   return spots.reduce((u,v)=>Math.hypot(u.x-x,u.y-y)<Math.hypot(v.x-x,v.y-y)?u:v).i
  };
  $('above').onclick=()=>{iso=false;draw()};$('slant').onclick=()=>{iso=true;draw()};
  big.onpointermove=e=>{over=nearest(e);draw()};big.onclick=e=>choose(nearest(e));
  drawer.querySelectorAll('[data-zone]').forEach(b=>b.onpointerenter=()=>{over=+b.dataset.zone;draw()});
  draw()
 }
 function update(site,deck,t){
  const view=deck.walking()||deck.mode==='zone';
  mini.hidden=!view||lite;
  if(t-last<.105&&last>=0)return;last=t;
  if(big?.isConnected)paint(big,site,iso,t);
  if(view){
   const p=site.player;
   if(site.game&&(Math.abs(p.x)>19||p.z>13||p.z< -30||site.game.life.waypoint))worldPanel.paint(mini,site,true);
   else paint(mini,site,false,t)
  }
 }
 return {html,bind,update,target(i,site){selected=i;prev='';over=-1;paint(mini,site,false,0);mini.hidden=false},hide(){mini.hidden=true;last=-1;over=-1}}
}