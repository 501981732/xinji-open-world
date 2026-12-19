import {PI,TAU,sin,cos,min,floor,round,hash,random} from './math.js'
import {tint,faceUV} from './mesh.js'
const frond=faceUV(1,1,4,2,.005)
export function conifer(p,x,z,h=7,thin=false){
 const {k,m}=p
 const r=random(hash(round(x*9.1),round(z*14.4)))
 const c=thin?0x54794f:0x527742,s=thin?h*.133:h*.28
 m.pole(x,-.01,z,h*.024,h*.96,0x57432b,h*.004,7)
 const leaves=k.get('leaves')
 for(let j=0;j<8;j++){
  const y=h*(.13+.102*j),a=r()*4,R=s*(thin?.68+.22*sin(j*.48):1-.103*j)
  for(let i=0;i<(thin?5:9);i++){
   const t=i*2.389+a,rad=R*(.45+r()*.3),u=x+cos(t)*rad,v=z+sin(t)*rad
   const ht=h*(thin?.245:.184)*(1+.12*r())
   if(i%3===0)m.tube(x,y+ht*.19,z,u,y+.029,v,h*.008,0x554628,h*.0032,3)
   leaves.face(u,y-r()*.25,v,R*(.83+r()*.41),ht,t-PI*.5+r()*.8,tint(c,.44+.2*r()),frond,tint(c,1.22+.37*r()))
  }
 }
 for(let j=0;j<4;j++){
  const a=j*TAU/4
  leaves.face(x,h*.73,z,s*.83,.306*h,a,c,frond,tint(c,1.47))
 }
 k.get('shadow').flat(x,.186,z,2.77*s,2.72*s,0,0x382a22)
}
