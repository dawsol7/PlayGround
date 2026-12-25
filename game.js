import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9c1bc');scene.fog=new THREE.FogExp2('#a9c1bc',.0044);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,900);
scene.add(new THREE.HemisphereLight('#e7f1df','#66766d',2.15));
const sun=new THREE.DirectionalLight('#fff0cb',3.3);sun.position.set(-80,120,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;scene.add(sun);
const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat('#aeb6a0'), roadMat=mat('#465250'), concrete=mat('#c7c5b1'), railMat=mat('#596064',.3,.75);
const routePoints=[new THREE.Vector3(-15,.12,56),new THREE.Vector3(-8,.12,42),new THREE.Vector3(-2,.12,27),new THREE.Vector3(2,.12,12),new THREE.Vector3(5,.12,-6),new THREE.Vector3(10,.12,-23),new THREE.Vector3(20,.12,-37),new THREE.Vector3(33,.12,-50),new THREE.Vector3(47,.12,-57),new THREE.Vector3(66,.12,-61),new THREE.Vector3(83,.12,-67)];
const route=new THREE.CatmullRomCurve3(routePoints,false,'centripetal');route.curveType='centripetal';
const routeLength=route.getLength();
const stops=[
 {name:'Dworzec Główny',at:.035,sub:'Main Railway Station'},
 {name:'Teatr Słowackiego',at:.16,sub:'Theatre Square'},
 {name:'Stary Kleparz',at:.31,sub:'Old Kleparz Market'},
 {name:'Plac Inwalidów',at:.50,sub:'Invalids’ Square'},
 {name:'Urzędnicza',at:.69,sub:'Urzędnicza Street'},
 {name:'Bronowice',at:.94,sub:'Bronowice Terminus'}
];
const tramAt=d=>route.getPointAt(THREE.MathUtils.clamp(d/routeLength,0,1));
const tangentAt=d=>route.getTangentAt(THREE.MathUtils.clamp(d/routeLength,0,1)).normalize();
function mesh(geometry,material,parent=scene){const o=new THREE.Mesh(geometry,material);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(parent,w,h,d,material,x=0,y=0,z=0){const o=mesh(new THREE.BoxGeometry(w,h,d),material,parent);o.position.set(x,y,z);return o}
const ground=mesh(new THREE.PlaneGeometry(700,700),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;
// Repeating city blocks, with open corridors around the tram boulevard.
const colors=['#d9cdb6','#e4d6bd','#b8c2b5','#d0bfa4','#c9d1c5','#d6c6b4','#b9bcae','#e7d8bd'];
const buildingMats=colors.map(c=>mat(c));const roofMats=['#75736b','#8b7867','#6c7774'].map(c=>mat(c));
const rng=(a,b)=>a+Math.random()*(b-a);
for(let gx=-7;gx<=7;gx++)for(let gz=-7;gz<=7;gz++){
 const x=gx*22+11,z=gz*22+11;
 if(Math.hypot(x,z)>190)continue;
 let near=999;for(let i=0;i<=24;i++){const p=route.getPointAt(i/24);near=Math.min(near,Math.hypot(p.x-x,p.z-z));}
 if(near<12.5)continue;
 const w=rng(11,17),d=rng(11,17),h=rng(9,24);const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
 box(group,w,h,d,buildingMats[Math.floor(rng(0,buildingMats.length))],0,h/2,0);
 const roof=box(group,w+.2,.35,d+.2,roofMats[Math.floor(rng(0,roofMats.length))],0,h+.16,0);
 // Facade window ribbons and cornice give the block a Kraków old-town rhythm.
 const winMat=mat('#56716f',.36,.1);const facade=new THREE.Group();group.add(facade);
 for(let y=2.3;y<h-1;y+=3.1){for(let side of [-1,1])for(let xx=-w/2+1.15;xx<w/2-.5;xx+=2.35){
   const ww=.72,hh=1.18;box(facade,ww,hh,.09,winMat,xx,y,side*(d/2+.055));
   if(Math.random()<.3)box(facade,ww+.2,.13,.12,concrete,xx,y-.73,side*(d/2+.08));
 }}
 for(let y=2.3;y<h-1;y+=3.1)for(let side of [-1,1])for(let zz=-d/2+1;zz<d/2;zz+=2.6)box(facade,.09,1.15,.72,winMat,side*(w/2+.055),y,zz);
 if(Math.random()<.18){const spire=mesh(new THREE.ConeGeometry(1.7,5,4),roofMats[0],group);spire.position.set(0,h+2.7,0);}
}
// Roads run beneath the route as a broad, asphalt boulevard.
const roadGeometry=new THREE.BufferGeometry(),roadVertices=[],roadIndices=[];
for(let i=0;i<=520;i++){const u=i/520,p=route.getPointAt(u),t=route.getTangentAt(u),side=new THREE.Vector3(t.z,0,-t.x).normalize();roadVertices.push(p.x-side.x*5,-.31,p.z-side.z*5,p.x+side.x*5,-.31,p.z+side.z*5);if(i<520){const a=i*2;roadIndices.push(a,a+1,a+2,a+1,a+3,a+2);}}
roadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(roadVertices,3));roadGeometry.setIndex(roadIndices);roadGeometry.computeVertexNormals();const road=mesh(roadGeometry,roadMat);road.castShadow=false;
// Twin rails, sleepers, overhead wire and catenary poles follow the route spline.
const railGroup=new THREE.Group();scene.add(railGroup);
for(const side of [-.78,.78]){const pts=[];for(let i=0;i<=450;i++){const p=route.getPointAt(i/450);const t=route.getTangentAt(i/450);pts.push(new THREE.Vector3(p.x+t.z*side,.025,p.z-t.x*side));}const r=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),550,.065,7,false),railMat,railGroup);r.castShadow=true;}
for(let i=0;i<=routeLength;i+=1.35){const p=tramAt(i),t=tangentAt(i),bar=mesh(new THREE.BoxGeometry(2.35,.105,.17),mat('#6a665b'),railGroup);bar.position.set(p.x,.005,p.z);bar.rotation.y=Math.atan2(-t.x,-t.z);bar.castShadow=false;}
const wireMat=new THREE.MeshStandardMaterial({color:'#74817d',roughness:.25,metalness:.8});const wirePts=[];for(let i=0;i<=180;i++){const p=route.getPointAt(i/180);wirePts.push(new THREE.Vector3(p.x,7.1,p.z));}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts),300,.035,6,false),wireMat);
for(let i=0;i<=routeLength;i+=18){const p=tramAt(i),t=tangentAt(i);const side=new THREE.Vector3(t.z,0,-t.x);const pole=mesh(new THREE.CylinderGeometry(.11,.16,7.5,8),mat('#505e5a'),scene);pole.position.set(p.x+side.x*5,3.55,p.z+side.z*5);const arm=box(scene,4.6,.12,.12,mat('#67716a'),p.x+side.x*2.7,6.85,p.z+side.z*2.7);arm.rotation.y=Math.atan2(-t.x,-t.z);}
// Tram stops and platforms.
const platformMat=mat('#d2c9b2'), signMat=mat('#f1e7ce'), green=mat('#d7e78c',.48), dark=mat('#1e2b2c');
const stationGroups=[];
for(let idx=0;idx<stops.length;idx++){
 const s=stops[idx],p=tramAt(routeLength*s.at),t=tangentAt(routeLength*s.at),side=new THREE.Vector3(t.z,0,-t.x),g=new THREE.Group();scene.add(g);g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(-t.x,-t.z);
 box(g,3.3,.23,13,platformMat,side.x*3,.02,side.z*3);
 for(let j=-1;j<=1;j++){const bench=box(g,1.5,.48,.35,mat('#715b46'),side.x*3,.42,j*3+1);}
 const pole=mesh(new THREE.CylinderGeometry(.08,.1,3.5,8),mat('#3f514d'),g);pole.position.set(side.x*5,1.75,side.z*5);
 const sign=box(g,.9,1.18,.13,green,side.x*5,3.25,side.z*5);sign.rotation.y=.35;
 stationGroups.push({group:g,position:p,side});
}
function makeLabel(title,sub,color='#fff'){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='rgba(20,35,34,.88)';ctx.roundRect(2,2,508,124,14);ctx.fill();ctx.fillStyle=color;ctx.font='700 36px Manrope';ctx.fillText(title,22,55);ctx.fillStyle='rgba(244,242,224,.78)';ctx.font='500 22px monospace';ctx.fillText(sub,22,94);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sp.scale.set(9,2.25,1);return sp;
}
// Landmark silhouettes: station hall, theatre, market awnings, basilica, and a distant mound.
function landmark(x,z,name,kind){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const wall=mat(kind==='church'?'#d5c9ad':'#d7c8b0'),roof=mat(kind==='church'?'#71877c':'#806b5e'),trim=mat('#e5d8bf');
 if(kind==='station'){box(g,20,10,9,wall,0,5,0);for(let i=-2;i<=2;i++){const arch=mesh(new THREE.CylinderGeometry(2,2,9,16,1,true,0,Math.PI),roof,g);arch.position.set(i*3.4,10,0);arch.rotation.z=Math.PI/2;}const top=mesh(new THREE.ConeGeometry(6,5,4),roof,g);top.position.set(0,14,0);top.rotation.y=Math.PI/4;}
 else if(kind==='church'){box(g,11,14,10,wall,0,7,0);for(const xoff of [-4,4]){const tower=box(g,3.2,22,3.2,wall,xoff,11,0);const sp=mesh(new THREE.ConeGeometry(2.2,7,4),roof,g);sp.position.set(xoff,25,0);}const nave=mesh(new THREE.ConeGeometry(7.5,8,4),roof,g);nave.position.set(0,18,0);nave.rotation.y=Math.PI/4;}
 else {box(g,18,8,10,wall,0,4,0);for(let i=-2;i<=2;i++)box(g,1.6,2.8,.2,trim,i*3,3,5.12);const top=mesh(new THREE.ConeGeometry(10,4,4),roof,g);top.position.y=10;top.rotation.y=Math.PI/4;}
 }

landmark(-28,53,'DWORZEC GŁÓWNY','station');landmark(24,7,'TEATR SŁOWACKIEGO','civic');landmark(-14,-10,'STARY KLEPARZ','civic');landmark(47,-24,'KOŚCIÓŁ','church');landmark(97,-75,'BRONOWICE','civic');
// Simple park islands, trees, old fashioned street lights and benches.
const trunk=mat('#725740'),leafMats=['#718b70','#829475','#a4a876'].map(c=>mat(c));
for(let i=0;i<190;i++){const x=rng(-150,150),z=rng(-150,150);let near=999;for(let j=0;j<=16;j++){const p=route.getPointAt(j/16);near=Math.min(near,Math.hypot(p.x-x,p.z-z));}if(near<11||Math.random()>.43)continue;const h=rng(3.2,5.5);const tr=mesh(new THREE.CylinderGeometry(.12,.21,h,6),trunk);tr.position.set(x,h/2-.3,z);const crown=mesh(new THREE.IcosahedronGeometry(rng(1.25,2.2),1),leafMats[Math.floor(rng(0,3))]);crown.position.set(x,h+.5,z);crown.castShadow=true;}
for(let i=0;i<=routeLength;i+=28){const p=tramAt(i),t=tangentAt(i),side=new THREE.Vector3(t.z,0,-t.x);for(const sign of [-1,1]){const x=p.x+side.x*8*sign,z=p.z+side.z*8*sign;const l=mesh(new THREE.CylinderGeometry(.07,.1,4,7),mat('#394944'));l.position.set(x,2,z);const head=mesh(new THREE.SphereGeometry(.22,8,6),mat('#f8df9b',.4));head.position.set(x,3.85,z);}}
// Tram model in local coordinates; nose faces negative Z.
const tram=new THREE.Group();scene.add(tram);
const body=mat('#f1ead3',.48), red=mat('#cb493f',.42), glass= new THREE.MeshStandardMaterial({color:'#24383a',metalness:.25,roughness:.22}), tire=mat('#252a2a'), metal=mat('#9da59b',.28,.8);
const shell=box(tram,2.45,2.45,13,body,0,1.8,0);shell.castShadow=true;
box(tram,2.5,.46,13.05,red,0,.68,0);box(tram,2.5,.16,13.05,red,0,2.93,0);
// front/rear rounded-ish cabs and windshields
box(tram,2.28,.92,1.25,body,0,2.95,-5.75);box(tram,1.8,.72,.08,glass,0,2.52,-6.41);
box(tram,2.28,.85,1.18,body,0,2.82,5.85);box(tram,1.8,.57,.08,glass,0,2.48,6.45);
for(let side of [-1,1]){
 for(let z=-4.5;z<=4.6;z+=1.65){box(tram,.075,1.18,.1,red,side*1.235,2.2,z);box(tram,.075,1.19,1.18,glass,side*1.238,2.2,z+.76);}
 box(tram,.1,.15,9.7,red,side*1.25,1.48,0);
 for(let z of [-4.7,4.7]){const wheel=mesh(new THREE.CylinderGeometry(.43,.43,.22,16),tire,tram);wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.23,.56,z);const hub=mesh(new THREE.CylinderGeometry(.2,.2,.24,12),metal,tram);hub.rotation.z=Math.PI/2;hub.position.set(side*1.23,.56,z);}
}
box(tram,2.1,.12,3,mat('#b9b9ae'),0,3.13,-2.8);box(tram,.14,.12,1.1,metal,0,3.45,-2.8);
for(const x of [-.83,.83]){const light=mesh(new THREE.SphereGeometry(.12,12,8),mat('#f6e2a5',.3),tram);light.position.set(x,2.55,-6.48);}
const destinationBoard=box(tram,.9,.22,.07,mat('#233132'),0,3.08,-6.48);
const boardLabel=makeLabel('4','BRONOWICE','#def095');boardLabel.scale.set(1.25,.34,1);boardLabel.position.set(0,3.08,-6.53);tram.add(boardLabel);
// Roof pantograph.
for(let z of [-2.7,2.1])box(tram,.12,.65,.12,metal,0,3.45,z);
const pant=box(tram,1.35,.08,.08,metal,0,3.82,-.3);pant.rotation.z=-.42;box(tram,.08,.55,.08,metal,.6,4.08,-.3);
// Contact sparks/headlights are subtle ambient cues.
const headlight=new THREE.PointLight('#ffe9ad',.8,17);headlight.position.set(0,2.4,-6.7);tram.add(headlight);

const keys=new Set();let throttle=0,brake=0,speed=0,dist=0,charge=0,doorOpen=false,stopped=false,stopTimer=0,stopIndex=0,completed=false,camMode=0;
const maxSpeed=19.45; // 70 km/h
const stateEls={speed:document.querySelector('#speed'),speedFill:document.querySelector('#speed-fill'),power:document.querySelector('#power-read'),stopName:document.querySelector('#stop-name'),stopDist:document.querySelector('#stop-distance'),stopNumber:document.querySelector('#stop-number'),stopStatus:document.querySelector('#stop-status'),driveState:document.querySelector('#drive-state'),driveHint:document.querySelector('#drive-hint'),routeProgress:document.querySelector('#route-progress'),stations:document.querySelector('#route-stations'),toast:document.querySelector('#toast'),banner:document.querySelector('#stop-banner'),map:document.querySelector('#map-overlay')};
stops.forEach((s,i)=>{const dot=document.createElement('i');dot.className='station-dot'+(i===0?' current':'');stateEls.stations.appendChild(dot);});
const routePercents=stops.map(s=>s.at);let toastTimeout;
function toast(text){stateEls.toast.textContent=text;stateEls.toast.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>stateEls.toast.classList.remove('show'),1900);}
function nextStopDistance(){return stopIndex<stops.length?Math.max(0,stops[stopIndex].at*routeLength-dist):0;}
function doors(){if(!stopped){toast('BRAKE TO A COMPLETE STOP FIRST');return;}doorOpen=!doorOpen;toast(doorOpen?'DOORS OPEN · PASSENGERS BOARDING':'DOORS CLOSED');if(doorOpen)stopTimer=Math.max(stopTimer,2.8);}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);if([' ','arrowup','arrowdown'].includes(k))e.preventDefault();if(k==='e'&&!e.repeat)doors();if(k==='c'&&!e.repeat){camMode=(camMode+1)%3;toast(['CHASE CAMERA','CAB CAMERA','WIDE CAMERA'][camMode]);}if(k==='m'&&!e.repeat)stateEls.map.classList.toggle('open');if(k==='h'&&!e.repeat){toast('TRAM BELL  🔔');}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const bindHold=(id,field)=>{const el=document.querySelector(id);if(!el)return;const down=e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);keys.add(field);};const up=e=>{e.preventDefault();keys.delete(field);};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);};bindHold('#throttle-touch','touchpower');bindHold('#brake-touch','touchbrake');
document.querySelector('#door-touch').addEventListener('pointerdown',e=>{e.preventDefault();doors();});document.querySelector('#map-toggle').addEventListener('click',()=>stateEls.map.classList.toggle('open'));document.querySelector('#map-close').addEventListener('click',()=>stateEls.map.classList.remove('open'));
// Map overview path and station markers.
const mapPoints=document.querySelector('#map-points');const mp=stops.map((s,i)=>{const positions=[[24,195],[74,169],[139,118],[202,86],[268,53],[329,35]];const [x,y]=positions[i];const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','5');c.setAttribute('class','map-stop'+(i===0?' active':''));mapPoints.appendChild(c);return c;});const tramMarker=document.createElementNS('http://www.w3.org/2000/svg','circle');tramMarker.setAttribute('r','6');tramMarker.setAttribute('class','map-tram');mapPoints.appendChild(tramMarker);
const mapPos=[[24,195],[74,169],[105,145],[139,118],[174,104],[202,86],[237,72],[268,53],[329,35]];
let lastTime=performance.now(),elapsed=0;dist=routeLength*stops[0].at;
function update(dt){
 elapsed+=dt;
 if(stopIndex===0&&stopped&&dist<=routeLength*stops[0].at+.2&&!keys.has('w')&&!keys.has('arrowup')&&!keys.has('touchpower')){stopped=false;doorOpen=false;stateEls.banner.classList.remove('visible');}
 const wantsPower=keys.has('w')||keys.has('arrowup')||keys.has('touchpower');const wantsBrake=keys.has('s')||keys.has('arrowdown')||keys.has(' ')||keys.has('touchbrake');
 if(!completed){throttle=THREE.MathUtils.damp(throttle,wantsPower&&!stopped?1:0,2.2,dt);brake=THREE.MathUtils.damp(brake,wantsBrake?1:0,5,dt);
  const grade=Math.sin(dist*.018)*.035;const engine=throttle*1.12*(1-speed/maxSpeed*.36);const braking=brake*3.2;const drag=.055*speed+.004*speed*speed;let accel=engine-braking-drag-grade;
  if(stopped){speed=0;accel=0;throttle=0;if(doorOpen){stopTimer-=dt;if(stopTimer<=0){doorOpen=false;stopped=false;stateEls.banner.classList.remove('visible');toast('DOORS CLOSED · DEPART WHEN READY');}}}
  else{speed=Math.max(0,Math.min(maxSpeed,speed+accel*dt));dist=Math.min(routeLength,dist+speed*dt);}
 }
 const p=tramAt(dist),t=tangentAt(dist),yaw=Math.atan2(-t.x,-t.z);tram.position.set(p.x,.1+Math.min(.06,speed*.002),p.z);tram.rotation.set(0,yaw,0);
 // mild body lean follows curve centripetal acceleration.
 const ahead=tangentAt(Math.min(routeLength,dist+1)),turn=t.x*ahead.z-t.z*ahead.x;tram.rotation.z=THREE.MathUtils.damp(tram.rotation.z,THREE.MathUtils.clamp(-turn*speed*.022,-.075,.075),4,dt);
 const kmh=Math.round(speed*3.6);stateEls.speed.textContent=String(kmh).padStart(2,'0');stateEls.speedFill.style.width=`${Math.min(100,kmh/70*100)}%`;stateEls.power.textContent=`${Math.round(throttle*100)}%`;
 const nd=nextStopDistance(),near=nd<140;stateEls.stopName.textContent=stopIndex<stops.length?stops[stopIndex].name:'End of line';stateEls.stopNumber.textContent=`${String(Math.min(stopIndex+1,stops.length)).padStart(2,'0')} / ${String(stops.length).padStart(2,'0')}`;stateEls.stopDist.textContent=nd<1000?`${Math.round(nd)} m`:`${(nd/1000).toFixed(1)} km`;
 stateEls.stopStatus.textContent=stopped?'DOORS OPEN':near?'STOP REQUESTED':'APPROACHING';
 if(stopIndex<stops.length){const target=stops[stopIndex].at*routeLength;if(!stopped&&dist>=target-7&&dist<=target+7&&speed<1.6){dist=target;speed=0;stopped=true;doorOpen=true;stopTimer=3.8;stateEls.banner.classList.add('visible');toast(`${stops[stopIndex].name.toUpperCase()} · STOP`);}
  if(!stopped&&dist>target+20){stopIndex++;if(stopIndex>=stops.length)completed=true;}
 }
 if(stopped){stateEls.driveState.textContent='STOP · BOARDING';stateEls.driveHint.textContent='Doors open · passengers boarding';}
 else if(speed<.15){stateEls.driveState.textContent='READY TO DEPART';stateEls.driveHint.textContent='Release the brake and apply power';}
 else if(brake>.15){stateEls.driveState.textContent='BRAKING';stateEls.driveHint.textContent='Regenerative brake active';}
 else{stateEls.driveState.textContent='IN SERVICE';stateEls.driveHint.textContent=near?'Brake gently for the next stop':'Follow the line · watch the stops';}
 if(completed){stateEls.driveState.textContent='LINE COMPLETE';stateEls.driveHint.textContent='Excellent driving · press R to run again';}
 const prog=dist/routeLength*100;stateEls.routeProgress.style.width=`${prog}%`;
 [...stateEls.stations.children].forEach((el,i)=>el.className='station-dot'+(i<stopIndex?' passed':i===stopIndex?' current':''));
 const mapIdx=dist/routeLength*(mapPos.length-1),mi=Math.floor(mapIdx),mf=mapIdx-mi;const ma=mapPos[mi]||mapPos[mapPos.length-1],mb=mapPos[Math.min(mi+1,mapPos.length-1)];tramMarker.setAttribute('cx',ma[0]+(mb[0]-ma[0])*mf);tramMarker.setAttribute('cy',ma[1]+(mb[1]-ma[1])*mf);
 document.querySelector('#map-current-label').textContent=`Tram 408 · ${stopped?stops[Math.min(stopIndex,stops.length-1)].name:near?stops[stopIndex]?.name||'Bronowice':'Line 4'}`;const minutes=8*60+42+elapsed/60;document.querySelector('#map-clock').textContent=`${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(Math.floor(minutes%60)).padStart(2,'0')}`;
}
function cameraUpdate(dt){const p=tram.position,t=tangentAt(dist),back=new THREE.Vector3(-t.x,0,-t.z);
 let desired,target;
 if(camMode===0){desired=p.clone().add(back.multiplyScalar(19)).add(new THREE.Vector3(0,10,0));target=p.clone().add(new THREE.Vector3(0,2,0)).add(t.clone().multiplyScalar(5));}
 else if(camMode===1){const side=new THREE.Vector3(t.z,0,-t.x);desired=p.clone().add(new THREE.Vector3(0,2.45,0)).add(t.clone().multiplyScalar(-1.3));target=desired.clone().add(t.clone().multiplyScalar(30)).add(new THREE.Vector3(0,-1.3,0));}
 else{desired=p.clone().add(back.multiplyScalar(30)).add(new THREE.Vector3(0,17,0));target=p.clone().add(new THREE.Vector3(0,0,0));}
 camera.position.lerp(desired,1-Math.exp(-dt*2.6));camera.lookAt(target);
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-lastTime)/1000);lastTime=now;update(dt);cameraUpdate(dt);renderer.render(scene,camera);}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&completed){location.reload();}});
// Hide the loading veil only once the first scene frame is on screen.
requestAnimationFrame(()=>{document.querySelector('#loading').style.opacity='0';setTimeout(()=>document.querySelector('#loading')?.remove(),750);});
requestAnimationFrame(frame);
