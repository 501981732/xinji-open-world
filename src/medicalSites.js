// Game geometry in metres. The older western entrance on Shulu Avenue is
// recognisable in the local traffic department's 2020 photos. The project
// to its east has a separate location and an unverified opening date.
// See the source notes. No pins denote a medical service or emergency route.
import {cos,sin} from './math.js'
export const WEST={x:-115.4,z:469.9,a:.032}
export const EAST={x:3245.5,z:219,a:.011}
// Local x, z, facade width, depth, angle, storeys, facade treatment.
// Independent references constrain the stepped outlines, not bay counts.
export const oldBlocks=[
 [38.31,71.26,56.62,41.64,-.011,5,'clinic'],
 [-19.22,65.4,27.4,21.4,.754,8,'ward'],
 [-39.33,82.39,15.92,33.45,.077,7,'link'],
 [-57.16,69.79,27.08,17.68,-.598,5,'west'],
 [-38.32,100.81,77.8,17.32,-.03,8,'rear'],
 [-24.82,7.12,10.22,6.41,.037,1,'store'],
 [-85.43,13.71,10.96,29.84,-.016,2,'store']
]
export const newBlocks=[
 [-4.85,-36.6,140.1,28.04,0,13,'upper'],
 [-2.41,-6,15.84,37.5,0,4,'connector'],
 [0,95.21,23.08,150.15,0,4,'spine'],
 ...[36.4,71.2,106.4,142.6].flatMap((v,j)=>[-1,1].map(s=>[30.5*s,v,50.1,20.79,0,4,'fin'+j])),
 ...[-1,1].map(s=>[s*49,99,12.82,135.9,0,3,'outer']),
 [0,159.71,105.5,23.84,0,4,'lobby'],
 [119.41,54.2,16,50,0,3,'east'],[119.41,132,16.2,49,0,3,'east'],
 [114.6,-24,32,14.9,0,2,'east']
]
function outline(o,[x,z,w,d,a]){
 const u=o.x+x*cos(o.a)-z*sin(o.a),v=o.z+x*sin(o.a)+z*cos(o.a)
 const co=cos(a+o.a),si=sin(a+o.a)
 return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>[u+i*w*co/2-j*d*si/2,v+i*w*si/2+j*d*co/2])
}
export const carePlan=[
 [3441,788,3442,767,3495,767,3496,760,3504,761,3505,788],
 [3543,775,3543,759,3566,760,3567,777,3556,778,3550,774],
 [3446,816,3454,816,3454,819,3446,819],
 ...oldBlocks.map(b=>outline(WEST,b)),...newBlocks.map(b=>outline(EAST,b))]
export const hospitalOld=[-208,465,-170,465,-141,463,-61,470,-47,473,-49,575,-105,576,-105,590,-199,590,-199,547,-208,541]
export const hospitalEast=[3132,-29,3406,-25,3397,431,3366,436,3141,432,3121,407]
export function hospitalReplace(x,z){
 // Remove superseded, sometimes overlapping roof boxes. Reuse other
 // buildings on the same block and leave the residential streets intact.
 return x> -210&&x< -47&&z>461&&z<590||x>3108&&x<3406&&z> -113&&z<430
}
export function addExtensions(data){
 const a=data.roads.find(q=>q[5]===785433131)?.[4]
 const b=data.roads.find(q=>q[5]===785433132)?.[4]
 const i=a?.indexOf(448.6),j=b?.indexOf(-601.4)
 if(!(i>=1&&j>=1&&a[i+1]===3034.2&&b[j+1]===3002.8))return
 // Distinct from the older stretch west of Yanxi Road. 50 m public
 // cross-section on Fangbei, four marked lanes in each direction.
 // Bit 64 records an inferred centreline, bit 1 a one-way carriageway.
 const up=[3021.9,-63.9,3022.2,-80.8],down=[3011.8,-80.9,3011.5,-64]
 a.splice(i+1,0,...up);b.splice(j+1,0,...down)
 // Estimated southern access to the school parcel. Connect to the
 // mapped corner at the east edge of the neighbourhood.
 const yuhong=data.roads.find(r=>r[5]===785432871)
 if(yuhong?.[4][14]===3650.6&&yuhong[4][15]===835.7){
  data.roads.push(['',1,72,5.11,[3650.6,835.7,3633.42,830.11,3573.4,829.14,3502,828.12,3463,827.71,3427,827.16],0])
 }
 const add=(name,w,p)=>data.roads.push([name,3,65,w,p,0])
 add('方碑大街',14.86,[3011.5,-64,3021.9,-63.9,3139,-63.1,3279,-61.87,3427,-60.3,3549.8,-59.02,3603.5,-58.4])
 add('方碑大街',14.86,[3603.7,-75.3,3549.8,-75.9,3427,-77.2,3279,-78.77,3139,-80,3022.2,-80.8,3011.8,-80.9])
 // Eastward extension of Shulu Ave. Retain the four original nodes
 // between the western service roads. Its lane count is an estimate.
 add('束鹿大街',10.86,[3013,465.5,3059,467.91,3132,468.88,3241.9,470.31,3398.8,472.45,3541,474.3,3595.3,474.9])
 add('束鹿大街',10.86,[3595.5,461.6,3541.2,460.98,3398.98,459.12,3242.08,457,3132.18,455.57,3059.1,454.63,3013.1,458.7])
 // Short end loops let a driver return without assuming another
 // north-south through street in the fields east of the new hospital.
 data.roads.push(['',1,73,8.81,[3603.5,-58.4,3610.46,-61.16,3613.25,-66.6,3610.72,-72.23,3603.7,-75.3],0],
  ['',1,73,7.63,[3595.3,474.9,3600.8,472.6,3603.1,468.3,3601,464.08,3595.5,461.6],0])
}
