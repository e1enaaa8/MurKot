import React from "react";
import { render, fireEvent, act, cleanup } from "@testing-library/react";
import Game from "../pages/_index";

describe("Взаимодействия кота с игрушками",()=>{
 let clock=1000, callback:FrameRequestCallback|null=null;
 beforeEach(()=>{
   clock=1000;callback=null;
   spyOn(performance,"now").and.callFake(()=>clock);
   spyOn(globalThis,"requestAnimationFrame").and.callFake((cb:FrameRequestCallback)=>{callback=cb;return 1});
   spyOn(globalThis,"cancelAnimationFrame").and.callFake(()=>{callback=null});
   const fixture={name:"Тест",room:0,coins:100,food:75,fun:70,health:100,clean:80,energy:85,litter:90,trust:60,water:85,sleep:false,last:Date.now(),x:180,y:270,owned:["ball","mouseToy","bear","paper","bow"],decor:[["aquarium","bird"],[],[],[]],stock:{meat:3},mess:[0,0,0,0]};
   spyOn(Storage.prototype,"getItem").and.callFake((k:string)=>k==="murkot-retro-3"?JSON.stringify(fixture):null);
   spyOn(Storage.prototype,"setItem").and.stub();
 });
 afterEach(()=>cleanup());
 function advance(ms:number){act(()=>{for(let i=0;i<ms;i+=25){clock+=25;const f=callback;callback=null;f?.(clock)}})}
 function simulate(label:string,object:string,ground:boolean=false){
   const {container,getByText}=render(<Game/>);
   if(label==="") fireEvent.click(container.querySelector('[data-object="'+object+'"]')!);else fireEvent.click(getByText(label));
   const cat=container.querySelector('g[class*="cat"]')!;
   const catPos=new Set<string>(),toyPos=new Set<string>();let reaches=0,airborne=0;
   for(let i=0;i<30;i++){advance(200);const obj=container.querySelector('[data-object="'+object+'"]');const pose=cat.getAttribute("transform")||"";catPos.add(pose);if(obj)toyPos.add(obj.getAttribute("transform")||"");if(container.querySelector('[data-paw="reach"]')?.getAttribute("visibility")==="visible")reaches++;let y=Number(pose.match(/translate\([^ ]+ ([^)]+)\)/)?.[1]);if(y<230)airborne++}
   expect(container.querySelectorAll('[data-object="'+object+'"]').length).toBe(1);
   expect(catPos.size).toBeGreaterThan(5);
   if(ground||object==="bow"||object==="paper")expect(toyPos.size).toBeGreaterThan(3);
   if(object==="bow"||object==="paper")expect(airborne).toBeGreaterThan(2);
   if(object!=="bow"&&object!=="paper")expect(reaches).toBeGreaterThan(0);
 }
 it("катит единственный мяч по полу и бежит следом",()=>simulate("","ball",true));
 it("преследует единственную мышь",()=>simulate("","mouse",true));
 it("прыгает за бантиком",()=>simulate("Бантик на верёвочке","bow"));
 it("бежит и прыгает за самолётиком",()=>simulate("Бумажные самолётики","paper"));
 it("двигает мишку и тянется к нему",()=>simulate("","bear",true));
 it("запрыгивает сбоку аквариума и тянется лапой",()=>simulate("","aquarium"));
 it("наблюдает за птицей и тянется к клетке",()=>simulate("","bird"));
});
