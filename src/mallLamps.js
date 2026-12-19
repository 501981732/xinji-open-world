// Original evening light program. The slender vertical ribs and warm
// edging follow Wanda's 2022 opening photo. The animation and clock are
// game features. The everyday schedule is not known.
export const towerProgram=`
  uniform float xjEvening;
`
export const towerLED=`
 float lampTime=xjTime*.31;
 vec2 led=vMapUv;
 float ribs=led.x;
 float col=floor(ribs);
 float r=abs(fract(ribs)-.5);
 float width=min(.58,max(fwidth(ribs)*.61,.014));
 float blur=1.-smoothstep(.015,.455,r);
 float core=clamp((min(.052,r+width)-max(-.052,r-width))/(2.*width),0.,1.);
 float face=mix(blur*.20+core*1.9,.291,smoothstep(.31,.816,width));
 float shift=.5+.5*sin(col*.273+lampTime*.744+led.y*6.57);
 float stripe=mix(.68,1.,step(.5,fract(col*.5)));
 vec3 rose=mix(vec3(.94,.01,.101),vec3(.658,.021,.493),shift);
 float head=.23*sin(col*.21-lampTime)+fract(.109*lampTime+.34)*1.78-.49;
 float streak=exp(-42.*abs(led.y-head))*step(.18,xjHash(vec2(col,1.)));
 float beam=exp(-310.*pow(abs(led.y-.41-.168*cos(lampTime-.163*col)),2.));
 float glitter=pow(xjHash(vec2(col,floor(led.y*111.))),11.)*(.5+.5*cos(71.*led.y-4.*lampTime-col));
 vec3 lit=mix(rose,vec3(.59,.82,1.),min(.93,.42*beam+glitter*.77+streak*.91));
 outgoingLight=lit*(.64+.82*stripe)*xjEvening;
 diffuseColor.a=clamp(face*xjEvening*(.85+.86*glitter+streak),0.,1.);
`
// Light leaking out onto the paving and onto the aluminium window reveals.
// Local depth is measured from the same east entrance as the geometry.
export const plazaSpill=`
  vec2 d=xjWorld.xz-vec2(1385.8,-2015.3);
  if(abs(d.y)<119.&&abs(d.x)<232.){
   vec2 q=vec2(dot(d,vec2(.0119997,-.999928)),dot(d,vec2(.999928,.0119997)));
   float aperture=1.-smoothstep(46.,57.,abs(q.x));
   float row=.68+.27*cos(q.x*.618)+.04*sin(q.x*14.);
   float shop=aperture*exp(-.156*abs(q.y-1.8));
   float welcome=exp(-.0058*q.x*q.x-.0057*(q.y-3.9)*(q.y-3.9));
   float ribbon=exp(-.0028*q.x*q.x-.005*(q.y-7.)*(q.y-7.));
   float column=exp(-.053*dot(q-vec2(-38.8,32.53),q-vec2(-38.8,32.53)));
   float lane=exp(-.163*abs(q.x+54.1))*smoothstep(0.,11.,-q.y)*(1.-smoothstep(210.,225.,-q.y));
   float stalls=exp(-.094*abs(q.x-59.8))*smoothstep(0.,10.,-q.y)*(1.-smoothstep(210.,225.,-q.y));
   float edge=lane*(.74+.26*sin(q.y*.62))+stalls*.42;
   vec3 sale=vec3(.66,.376,.164)*(row*.61*shop+edge*.5)+vec3(.55,.20,.11)*welcome;
   sale+=vec3(.17,.04,.053)*ribbon+vec3(.224,.217,.25)*column;
   outgoingLight+=sale*sqrt(max(vec3(.01),diffuseColor.rgb))*xjNight;
  }
`
export const cornerGlow=`
 float ramp=min(.71,xjNight*1.26);
 float floorY=vMapUv.y;
 float seat=1.-smoothstep(.25,.55,floorY);
 vec2 cell=floor(vec2(vMapUv.x*6.,floorY*2.));
 float spot=step(.17,xjHash(cell+floor(.117*xjWorld.xz)));
 float beam=(.18+.38*seat)*exp(-1.9*abs(fract(vMapUv.x*6.)-.5));
 vec3 warmth=mix(vec3(.67,.79,.88),vec3(1.,.724,.316),floorY);
 float door=exp(-51.*abs(floorY-.816))+.66*exp(-39.*abs(floorY-.315));
 outgoingLight=diffuseColor.rgb*warmth*(.094+.92*beam*spot+door);
 diffuseColor.a=clamp(ramp*.824,0.,1.);
`
