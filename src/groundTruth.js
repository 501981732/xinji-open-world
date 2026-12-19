import {shopFootprint} from './pictureHouse.js'
import {oldPlan} from './oldTownSite.js'
import {reviewedNames} from './roadNames.js'
import {forecourtPlan} from './coachSite.js'
import {addExtensions,carePlan} from './medicalSites.js'
// Reviewed local overrides. Original OpenStreetMap inputs remain in map/osm.gz.
// Streets use metres east / south in the same plane as the import. Widths,
// forecourt outlines and parking accesses are game approximations.
export function reconcile(data){
 const road=id=>data.roads.find(r=>r[5]===id)
 // In both Sentinel-2 frames (2025-06-10 and 2026-11-22) the last
 // 437 m of this dead end overlap the basin just south of Xujiazhuang.
 // Do not create a crossing. The packed OSM source is unchanged.
 const track=road(785432660)
 if(track&&track[4].length===14&&track[4][9]===-2902.7&&track[4][13]===-2465.7){
  track[4]=track[4].slice(0,10)
 }
 // The main parking aisle west of the Leather City uses the mapped
 // north/south line at x≈1513–1515. The earlier pair of unconnected
 // plaza roads ran through the observed parking rows and the apron.
 data.roads=data.roads.filter(r=>r[0]!=='皮革城广场'||r[5]!==0)
 // Two gaps between the access lanes are represented as short, estimated
 // connections. Keep the pedestrian apron between the two lanes clear.
 for(const [id,at,q,start] of [
  [785432169,-2112.5,[1513.6,-2112.8],[1513.5,-2097.6]],
  [785432170,1561.4,[1515.14,-2142.48],[1515.2,-2155.4]]
 ]){
  const p=road(id)?.[4],j=p?.indexOf(at)
  if(j>=0){
   p.splice(j+(j%2?1:2),0,...q)
   data.roads.push(['',1,72,5.4,[...start,...q],0])
  }
 }
 // Xinji's 2019 notice renamed the western arterial Yanyuan Road up to
 // Aosen Avenue. Its separate northern extension was in municipal service
 // by 2024. Preserve all imported junctions, including the S392 junction.
 for(const id of [785431968,785431969,785433120,785433121]){
  const r=road(id);if(r)r[0]='妍园路'
 }
 for(const [id,cut,fromNorth] of [[785433010,-803.2,true],[785433088,-792,false]]){
  const r=road(id),i=r?.[4].indexOf(cut)
  if(i>0&&i%2===0){
   const head=r[4].slice(0,i+2),tail=r[4].slice(i)
   r[0]='妍园路';r[4]=fromNorth?head:tail
   data.roads.push(['衡井线',r[1],r[2],r[3],fromNorth?tail:head,id])
  }
 }
 // Only change the segments whose direction and end streets are known.
 for(const [name,ids] of [
  ['古城大街',[1424817193,1424817194]],
  ['府北街',[785433091]],['和谐路',[785431996]],
  ['永安街',[785433095,785433096,785433020,785433047]],
  ['建设大街',[785433128,785433129]]
 ])for(const id of ids){const r=road(id);if(r)r[0]=name}
 const pingAn=road(785433094),j=pingAn?.[4].indexOf(-518.7)
 if(j>0){
  data.roads.push(['平安街',pingAn[1],pingAn[2],pingAn[3],pingAn[4].slice(0,j+2),pingAn[5]])
  pingAn[4]=pingAn[4].slice(j)
 }
 // The construction parcel and the operational shopping centre have different names.
 for(const z of data.land)if(z[0]==='天润广场'){z[0]='辛集万达广场';z[1]='retail'}
 for(const z of data.zones)if(z[0]==='天润广场')z[0]='辛集万达广场'
 // The east and west segments of Yong'an St have no name in this extract.
 const eastern=road(785433042),western=road(785433046)
 if(eastern)eastern[0]='永安街'
 if(western)western[0]='永安街'
 const side=road(785432970)
 if(eastern&&western&&side){
  // Shared nodes at each junction, so car navigation enters from the side road.
  const p=side[4],at=p.indexOf(-2357.2)
  if(at>=0){
   p.splice(at+1,0,1446.7,-2055.8,1446.5,-2000.2,1446.2,-1925.9)
   data.roads.push(['永安街',2,64,10.4,[1002,-1930.4,1129,-1929.1,1432,-1926.1,1446.2,-1925.9,1457.9,-1925.8],0])
   data.roads.push(['',1,72,5.4,[1446.7,-2055.8,1434,-2055.9,1434,-2028,1434,-2000.3,1446.5,-2000.2],0])
  }
 }
 // Min'an St between the north side of Wanda and Zhuoxi Gongguan.
 // Reconnect the west service road and the two carriageways separately.
 // Hexie alignment, widths and junction shapes are editorial estimates.
 const westLane=road(785433115),cross=road(785432170),old=road(785432959)
 const sideNode=side?.[4].indexOf(-2357.2),laneNode=westLane?.[4].indexOf(-2357)
 const he=road(785431996)
 if(laneNode>0&&sideNode>0&&cross?.[4].includes(-2142.7)&&he?.[4][0]===1125.9&&old){
  const j=old[4].indexOf(1136.4),k=old[4].indexOf(762.3)
  if(j>0&&k>0){
   side[4].splice(sideNode+1,0,1447.1,-2142.9)
   westLane[4].splice(laneNode+1,0,1458.9,-2142.8)
   const link=old[4].slice(k+2)
   old[4].splice(k+2,0,808,-2377.3)
   old[4].length=k+4
   data.roads.push(['古城大街',2,64,10.4,[808,-2377.3,...link],0])
   data.roads.push(['和谐路',2,64,10.4,[1136.4,-2375.2,1131.4,-2146.5,1129,-1929.1,1125.9,-1658.6],0])
   data.roads.push(['民安街',2,64,10.4,[846,-2150,1131.4,-2146.5,1447.1,-2142.9,1458.9,-2142.8,1467.8,-2142.7],0])
  }
 }
 // The sports centre sits between the football ground and Wenchang Road,
 // north of Aosen Avenue. Its internal service lanes are approximate.
 const frontage=road(785432594),wenchang=road(785432111)
 if(frontage&&wenchang){
  const j=frontage[4].indexOf(-3365.3),i=wenchang[4].indexOf(-3362.4)
  if(j>=0&&i>0){
   frontage[4].splice(j+1,0,424.7,-3367)
   wenchang[0]='文昌路'
   wenchang[4].splice(i-1,0,807.5,-3681.2,805.3,-3455.4)
   data.roads.push(['文体街',1,64,7.4,[288.8,-3687.5,424.7,-3685.9,617.9,-3683.5,807.5,-3681.2],0])
   data.roads.push(['',1,72,5.62,[424.7,-3367,424.7,-3460,424.7,-3502,424.7,-3651,424.7,-3685.9],0])
   data.roads.push(['',1,72,5.6,[424.7,-3460,518,-3459,617.9,-3457.8,805.3,-3455.4],0])
   data.roads.push(['',1,72,5.4,[617.9,-3683.5,617.9,-3650,617.9,-3457.8],0])
   data.roads.push(['',1,72,5.61,[424.7,-3651,617.9,-3650],0])
  }
 }
 // Short simulated pull-offs on opposite sides of Jianshe Avenue. The two
 // one-way carriageways keep their original direction and median.
 const eastbound=road(785433117),westbound=road(785433118)
 for(const [r,k,pts,lane] of [
  [westbound,-142.4,[-269.2,1401.8,-352.3,1400.1],[-269.2,1401.8,-285,1392.6,-310.2,1392.1,-336.1,1391.6,-352.3,1400.1]],
  [eastbound,-479.4,[-356.3,1408.4,-272,1410.1],[-356.3,1408.4,-339,1420.1,-313,1420.6,-287.4,1421.1,-272,1410.1]]
 ]){
  const i=r?.[4].indexOf(k)
  if(i>=0){r[4].splice(i+2,0,...pts);data.roads.push(['',1,73,5.1,lane,0])}
 }
 // Liuqian Road. Only name the observed portion at
 // the museum. Its driveway is a game access, not an official alignment.
 const east=road(785432974)
 if(east){
  const p=east[4],i=p.indexOf(4572.5),j=p.indexOf(5289.8)
  if(i>0&&j>i){
   const n=[5093.3,-1812.87],tail=p.slice(j)
   data.roads.push(['六前公路',east[1],east[2],east[3],[...p.slice(i,j),...n,...tail.slice(0,2)],east[5]])
   p.length=i+2
   data.roads.push(['',east[1],east[2],east[3],tail,east[5]])
   data.roads.push(['',1,72,6.8,[...n,5094,-1856,5106.4,-1887,5107.3,-1902.82,5104.95,-1923.29],0])
  }
 }
 // Bridge deck width follows a six lane cross-section. Preserve both original
 // connection nodes. Only the intermediate points align the two centre lines.
 const bridgeWest=road(1424121192),bridgeEast=road(1424121196)
 if(bridgeWest&&bridgeEast){
  for(const [way,side] of [[bridgeWest,-1],[bridgeEast,1]]){
   const p=way[4],points=[3730,3800,3900,4000,4100,4200,4300,4400,4500,4570]
   if(side===1)points.reverse()
   p.splice(2,0,...points.flatMap(z=>[1437.25+.001634*(z-3690)+side*5.835,z]))
   way[3]=11.54
  }
 }
 // The south end of the Xinzhong overpass is a surface junction. The
 // downloaded eastbound way has no node between its two closest points.
 // Model a northbound connection, with the map's estimated-road flag.
 const main=road(785431998),ramp=road(1424121195)
 if(main&&ramp&&ramp[4][0]===1446.4){
  const a=main[4],k=a.findIndex((v,i)=>i%2===0&&v>1446.4)
  if(k>=2&&a[k-2]<1446.4){
   const z=Math.round((a[k-1]+(1446.4-a[k-2])/(a[k]-a[k-2])*(a[k+1]-a[k-1]))*10)/10
   a.splice(k,0,1446.4,z)
   data.roads.push(['',2,65,6.13,[1446.4,z,ramp[4][0],ramp[4][1]],0])
  }
 }
 addExtensions(data)
 reviewedNames(data)
 return data
}
// Drawn by the 2D map as well as the minimap. The 3D structures replace
// corresponding old polygons in the published building data.
export const footprints=[
 ...carePlan,...forecourtPlan,...oldPlan,shopFootprint,
 [1345.2,-2413.4,1381.6,-2412.9,1382,-2452.3,1400.5,-2452.1,1400.2,-2405.03,1389.8,-2394.91,1345,-2395.4],
 [1387,-1906.58,1414.7,-1906.33,1414.34,-1865.42,1386.63,-1865.67],
 [3653,-1175.5,3699,-1177,3700,-1144.3,3654,-1143],
 [3656,-1118.4,3664.5,-1118.6,3665,-1098.4,3656.8,-1098.2],
 [3690.8,-1118.4,3700.5,-1118.8,3701,-1100.6,3691.4,-1100.3],
 [3672,-1065.3,3686,-1065.7,3686.43,-1054.1,3672.33,-1053.7],
 [3661.7,-1216.8,3684.7,-1217.5,3685.1,-1203.6,3662.1,-1202.9],
 [5078,-1981,5116,-1986,5119,-1954,5082,-1949],
 [5049,-1961,5069,-1963,5073,-1934,5053,-1932],
 [5126,-1970,5146,-1972,5149,-1943,5129,-1941],
 [5070,-1963,5080,-1964,5084,-1951,5072,-1950],
 [5118,-1969,5126,-1970,5128,-1957,5119,-1956],
 [1666,-1464,1816,-1462,1816,-1443,1753,-1443,1753,-1435,1725,-1435,1725,-1444,1666,-1445],
 [1744,-1369,1756,-1369,1756,-1365,1744,-1365],[1727,-1371,1732,-1371,1732,-1366,1727,-1366],
 [1894,-427,1919,-427,1919,-440,1946,-440,1946,-355,1894,-355],
 [-199.81,-47.52,-170.19,-47.52,-170.19,-32.94,-199.81,-32.94],
 [-188.4,19,-181.6,19,-181.6,24.3,-188.4,24.3],
 [-397,1363,-175,1367,-175,1380,-397,1376],
 [1485,3635,1491,3635,1491,3647,1485,3647],[1485,3657,1491,3657,1491,3672,1485,3672],
 [-105.5,2819.6,-44.8,2873.3,-59.3,2889.8,-120,2836.1],
 [-493.9,5292.2,-419,5320.2,-421,5327,-396.2,5336.3,-403.9,5356.9,-429,5347.6,-431.7,5354,-506.6,5326,-504,5319.5,-529.4,5309.9,-521.7,5289.3,-496.3,5298.7],
 [437,-3623,600,-3621,598,-3511,436,-3513],
 [305,-3616,322,-3616,321,-3517,304,-3517],
 [1582,-2290,1646,-2290,1655,-2280,1673,-2292,1708,-2278,1756,-2278,1792,-2292,1812,-2285,1881,-2290,1880,-1961,1791,-1959,1754,-1974,1708,-1974,1676,-1960,1657,-1972,1646,-1961,1581,-1961,1589,-2046,1593,-2128,1590,-2210],
 [1570,-1904,1638,-1903,1638,-1876,1603,-1876,1603,-1862,1570,-1862],
 [1164,-2117,1376,-2117,1376,-2106,1399,-2106,1399,-2053,1404,-2053,1404,-2035,1399,-2035,1399,-1956,1164,-1956],
 [70,-1557,224,-1557,224,-1510,177,-1510,177,-1495,118,-1495,118,-1510,70,-1510]
]
export function nearPlaza(x,z){
 // A radius alone crosses Jiaoyu Road and can call a storefront by the name
 // of the property across the street. Use the side of the street as well.
 if(z>=-2341&&z<=-1936&&x>=1483&&x<=1961)return 'leather'
 if(z>=-2132&&z<=-1940&&x>=1139&&x<=1444)return 'mall'
 if(x>1444&&x<1483&&z>=-2341&&z<=-1936)return 'road'
 if(x> -409&&x< -184&&z>1230&&z<1609){
  const y=z-(x+310)*.0196
  if(y<1397.5)return 'yiji'
  if(y>1413.5)return 'jinlu'
  return 'jianshe'
 }
 return ''
}

 // East verge between the ends of the two mapped service roads. This surface is
 // for traversing the scene only. It does not add a road or surveyed cycleway.
export const eastVergeX=z=>1458.18-(z-2447)*.00704
export const onVerge=(x,z,pad=0)=>z>2452&&z<3506&&Math.abs(x-eastVergeX(z))<2.84+pad

 // Narrow replacements, centred on the atlas footprints. Avoid clearing
 // neighbouring courtyards or the shops along Shifu Street.
const templeSites=[[3676.4,-1159.9],[3660.6,-1108.4],[3695.9,-1109.5],[3679.2,-1059.7],[3673.4,-1210.2]]
export function templeReplacement(b){
 if(b.x<3658||b.x>3699||b.z< -1212||b.z> -1058)return false
 return templeSites.some(([x,z])=>Math.abs(b.x-x)<.38&&Math.abs(b.z-z)<.38)
}
