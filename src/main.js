
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import * as teams from '@microsoft/teams-js';
import { LiveEvent, LiveShareClient } from '@microsoft/live-share';
const stage=document.querySelector('#stage'), status=document.querySelector('#status'), button=document.querySelector('#strike');
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(33,1,.1,100); camera.position.set(3.9,3.0,6.2);camera.lookAt(.65,.48,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;stage.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xfff4e3,0x9c98b6,2.1));const key=new THREE.DirectionalLight(0xfff4e6,3);key.position.set(-2,6,5);scene.add(key);const fill=new THREE.DirectionalLight(0xb7c4ff,1.3);fill.position.set(4,2,-3);scene.add(fill);
const pivot=new THREE.Group();pivot.position.set(2.4,.4,0);scene.add(pivot);let start=0;
const wood=new THREE.TextureLoader().load('./wood1.jpg');wood.colorSpace=THREE.SRGBColorSpace;
new OBJLoader().load('./hammerf.obj',obj=>{let count=0;obj.traverse(child=>{if(!child.isMesh || !/^(Cylinder|Circle)/.test(child.name))return;const mesh=child.clone();mesh.material=new THREE.MeshStandardMaterial({map:wood,color:0xdfb287,roughness:.58,metalness:.03});if(child.name==='Circle')scene.add(mesh);else{mesh.position.x-=2.4;mesh.position.y-=.4;pivot.add(mesh)}count++});if(!count){status.textContent='The model loaded, but no gavel parts were found.';status.classList.add('error');return}if(window.self===window.top){button.disabled=false;status.textContent='';}},undefined,()=>{status.textContent='Could not load the 3D model. Check your connection and refresh.';status.classList.add('error')});
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1?8:6.2;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(stage);resize();
function strike(){start=performance.now();const text=document.querySelector('#decision');text.classList.remove('show');void text.offsetWidth;text.classList.add('show')}
let event=null;
async function connectTeams(){
 if(window.self===window.top)return;
 button.disabled=true; status.textContent='Ansluter till mötet…';
 try {
  await teams.app.initialize();
  const client=new LiveShareClient(teams.LiveShareHost.create());
  const {container}=await client.joinContainer({initialObjects:{strike:LiveEvent}});
  event=container.initialObjects.strike;
  event.on('received',strike);
  await event.initialize();
  button.disabled=false; status.textContent='';
 }catch(error){console.error(error);status.textContent='Kunde inte ansluta till mötet.';status.classList.add('error')}
}
connectTeams();
button.addEventListener('click',async()=>{
 if(!event){if(window.self===window.top) strike();return}
 try{await event.send({strike:true})}catch(error){status.textContent='Kunde inte skicka klubbslaget.'}
});
function frame(t){requestAnimationFrame(frame);const elapsed=(t-start)/1000;if(start&&elapsed<1.3){const lift=elapsed<.5?Math.sin(elapsed/.5*Math.PI/2):elapsed<.75?Math.cos((elapsed-.5)/.25*Math.PI/2):0;pivot.rotation.z=-.65*lift}else pivot.rotation.z=0;renderer.render(scene,camera)}requestAnimationFrame(frame);
