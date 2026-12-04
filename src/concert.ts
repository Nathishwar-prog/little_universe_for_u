import * as T from "three";
export type ConcertCue={start:number;shot:"wide"|"medium"|"close"|"audience"|"shoulder";intensity:number;gesture:string};
export const concertCues:ConcertCue[]=[
 {start:0,shot:"wide",intensity:.25,gesture:"idle"},
 {start:18,shot:"medium",intensity:.45,gesture:"sing"},
 {start:48,shot:"shoulder",intensity:.6,gesture:"sing"},
 {start:78,shot:"close",intensity:.7,gesture:"sing"},
 {start:110,shot:"audience",intensity:.45,gesture:"sing"},
 {start:138,shot:"medium",intensity:.6,gesture:"sing"},
 {start:172,shot:"wide",intensity:.8,gesture:"sing"},
 {start:208,shot:"close",intensity:.5,gesture:"sing"},
 {start:244,shot:"shoulder",intensity:.8,gesture:"sing"},
 {start:270,shot:"wide",intensity:.35,gesture:"idle"}];
export function cueAt(time:number,cues=concertCues){return [...cues].reverse().find(c=>c.start<=time)||cues[0]}
export function createConcert(scene:T.Scene){
 const key=new T.SpotLight("#ffe0b5",0,22,.56,.65,1.3);key.position.set(-9,6,-4);key.target.position.set(-7,1.2,-8);scene.add(key,key.target);
 const rim=new T.PointLight("#d4c1ef",0,10,2);rim.position.set(-5,3,-10);scene.add(rim);
 const chair=new T.Group();const wood=new T.MeshStandardMaterial({color:"#765747",roughness:.8});
 const seat=new T.Mesh(new T.BoxGeometry(.65,.12,.6),wood);seat.position.y=.43;chair.add(seat);
 const back=new T.Mesh(new T.BoxGeometry(.65,.55,.08),wood);back.position.set(0,.76,.28);chair.add(back);
 for(const x of [-.26,.26])for(const z of [-.22,.22]){const leg=new T.Mesh(new T.CylinderGeometry(.03,.04,.43,12),wood);leg.position.set(x,.21,z);chair.add(leg)}
 chair.position.set(-7,0,-4.6);scene.add(chair);
 const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=256;const ctx=canvas.getContext("2d")!;ctx.fillStyle="#203d37";ctx.fillRect(0,0,1024,256);ctx.fillStyle="#f0d4a3";ctx.textAlign="center";ctx.font="38px Georgia";ctx.fillText("Reserved for the most special guest tonight",512,142,980);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(2.7,.675),new T.MeshBasicMaterial({map:texture}));sign.position.set(-9,.9,-5);scene.add(sign);
 return {update(time:number,enabled:boolean,reduced:boolean,position:T.Vector3,target:T.Vector3,audience:T.Vector3,performer:T.Vector3){
 const cue=cueAt(time);key.intensity=enabled?18+cue.intensity*12:0;rim.intensity=enabled?3+cue.intensity*3:0;
 if(!enabled)return cue;
 target.copy(performer).add(new T.Vector3(0,1.35,0));
 const shot=reduced?"medium":cue.shot;
 if(shot==="wide")position.set(-10,3,-1);
 if(shot==="medium")position.copy(target).add(new T.Vector3(1,.15,3.2));
 if(shot==="close")position.copy(target).add(new T.Vector3(.35,.15,1.8));
 if(shot==="audience"){target.copy(audience).add(new T.Vector3(0,1,0));position.copy(target).add(new T.Vector3(1,.2,-2.7))}
 if(shot==="shoulder"){position.copy(audience).add(new T.Vector3(.65,1.5,1.1))}
 return cue;
 }};
}
