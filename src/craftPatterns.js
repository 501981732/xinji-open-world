// Original silhouettes inspired by a pear orchard, Xinji's golden deer
// and a waterside walk. Each cut is a separate piece of the playable set.
export const POUCHES=[
 {name:'枣红',body:0xa54734,edge:'#65251e',ground:'#993f2e',leather:['#f8c143','#e98c26','#b4c375','#649263','#532d24','#ffe6b0','#e7e7cc','#fbcd81']},
 {name:'松柏',body:0x336a55,edge:'#1d4034',ground:'#2e5e50',leather:['#fcce76','#e59b46','#c2cf85','#819655','#6f3d2e','#ffe9b3','#ebefe1','#f9c997']},
 {name:'靛蓝',body:0x315787,edge:'#192b4b',ground:'#2e4971',leather:['#ffcc70','#ec8041','#7cc8bb','#4b9aa0','#9c6045','#fde2ae','#f6eed2','#ffb182']},
 {name:'焦糖',body:0xb66b28,edge:'#6e351e',ground:'#ad662f',leather:['#ffda81','#dc7340','#9fc283','#317461','#5f3628','#fff0c0','#f1efdb','#ffd49a']}
]
const piece=(name,tone,x,y,path)=>({name,tone,x,y,path})
export const MOTIFS=[
 {name:'梨园春早',place:'辛集梨园',parts:[
  piece('短枝',4,206,99,'M181 147 Q207 119 204 81 L217 76 Q221 115 193 151 Z'),
  piece('左叶',2,150,105,'M194 134 Q145 146 107 82 Q157 73 194 134Z'),
  piece('右叶',3,251,115,'M215 126 Q233 80 291 99 Q261 145 215 126Z'),
  piece('梨身',0,174,223,'M199 136 C153 114 149 170 129 196 C85 254 126 310 195 294 C245 268 228 174 199 136Z'),
  piece('向阳面',1,237,235,'M198 135 C235 121 234 169 259 197 C315 260 252 311 195 294 C226 267 228 175 198 135Z'),
  piece('花瓣',6,272,180,'M269 159 C241 132 232 171 250 176 C218 190 251 213 264 192 C264 221 303 206 284 186 C318 187 303 149 284 166 C296 138 266 135 269 159Z'),
  piece('高光',5,148,224,'M156 197 Q129 217 133 244 Q136 254 144 247 Q144 224 164 205 Q165 194 156 197 Z')
 ]},
 {name:'金鹿迎风',place:'兴华路',parts:[
  piece('鹿角',5,256,114,'M253 151 Q245 137 227 121 L213 118 L207 109 L222 112 L209 88 L214 84 L233 110 L233 86 L237 81 L242 121 L252 130 L252 108 L247 88 L253 89 L260 103 L275 80 L279 83 L265 112 L282 102 L288 104 L262 126 L261 152 Z'),
  piece('后腿',1,117,263,'M137 215 L166 233 L145 270 L92 293 L81 291 L87 282 L132 256 L120 231Z'),
  piece('前腿',5,248,239,'M214 220 L242 216 L276 222 L302 256 L298 263 L285 257 L263 236 L229 237 L206 248Z'),
  piece('鹿身',0,185,212,'M103 187 L136 198 C157 178 196 202 219 177 L241 198 C240 244 184 257 157 239 L134 265 L125 255 L126 218 Q109 207 103 187Z'),
  piece('脖颈',1,236,186,'M191 192 Q227 186 237 147 L261 158 Q249 202 230 221 L184 237 Q213 214 191 192Z'),
  piece('鹿首',0,268,155,'M245 159 L223 143 L219 131 L241 137 Q261 122 274 141 L306 152 L300 166 L272 169 L258 181Z'),
  piece('草坡',2,192,298,'M129 304 Q171 270 240 276 L272 283 Q213 283 175 313 Q151 312 129 304Z')
 ]},
 {name:'湖上掠影',place:'润泽湖',parts:[
  piece('落日',1,256,137,'M214 133 A42 42 0 1 0 298 133 A42 42 0 1 0 214 133Z'),
  piece('远波',2,210,251,'M98 251 C145 236 191 252 216 244 Q269 231 308 243 L298 254 C254 245 219 267 182 260 Q146 253 102 265Z'),
  piece('近波',3,174,287,'M116 278 Q153 270 185 281 Q225 293 276 267 L259 292 Q206 313 172 297 Q137 290 127 294Z'),
  piece('远翼',7,202,150,'M186 209 Q173 151 230 104 L219 149 L209 176 L220 207Z'),
  piece('颈与喙',0,271,189,'M202 192 Q246 196 260 179 Q277 163 286 177 L319 188 L284 188 Q269 206 221 212Z'),
  piece('飞鸟',6,182,208,'M83 193 L143 201 Q165 178 211 188 L249 193 L271 178 Q275 188 267 193 L240 207 Q192 246 143 216 L94 227 L116 208Z'),
  piece('近翼',5,152,149,'M207 198 Q200 144 104 112 L119 138 L108 135 L150 167 L134 166 L168 187 L155 188 L190 204Z')
 ]}
]
export const FULL=(1<<MOTIFS[0].parts.length)-1
export const countBits=n=>{let a=0;for(n>>>=0;n;n&=n-1)a++;return a}
export const project=code=>({art:MOTIFS[code>>2],color:POUCHES[code&3]})
export const size=MOTIFS.length*POUCHES.length
const safe=(v,lo,hi,alt=lo)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:alt
export function restoreWork(raw){
 const q=raw||{},stock=safe(q.stock,0,15),finished=safe(q.finished,0,(1<<size)-1)
 const masks=Array.from({length:size},(_,j)=>finished&1<<j?FULL:safe(q.masks?.[j],0,FULL))
 const worn=safe(q.worn,-1,size-1),choice=safe(q.choice,0,size-1)
 return {stock,finished,masks,choice,worn:worn>=0&&finished&1<<worn?worn:-1}
}
