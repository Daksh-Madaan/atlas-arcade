const fs=require('node:fs');
const prefix=process.argv[2],db=fs.readFileSync(prefix+'.dbf'),shp=fs.readFileSync(prefix+'.shp'),shx=fs.readFileSync(prefix+'.shx');
const fields={};let pos=1;
for(let i=32;db[i]!==13;i+=32){fields[db.toString('ascii',i,i+11).replace(/\0.*/,'')]=[pos,db[i+16]];pos+=db[i+16];}
const selected=new Set('AFG ALB DZA AND AGO ATG ARG ARM AUS AUT AZE BHS BHR BGD BRB BLR BEL BLZ BEN BTN BOL BIH BWA BRA BRN BGR BFA BDI CPV KHM CMR CAN CAF TCD CHL CHN COL COM COG COD CRI CIV HRV CUB CYP CZE DNK DJI DMA DOM ECU EGY SLV GNQ ERI EST SWZ ETH FJI FIN FRA GAB GMB GEO DEU GHA GRC GRD GTM GIN GNB GUY HTI HND HUN ISL IND IDN IRN IRQ IRL ISR ITA JAM JPN JOR KAZ KEN KIR PRK KOR KWT KGZ LAO LVA LBN LSO LBR LBY LIE LTU LUX MDG MWI MYS MDV MLI MLT MHL MRT MUS MEX FSM MDA MCO MNG MNE MAR MOZ MMR NAM NRU NPL NLD NZL NIC NER NGA MKD NOR OMN PAK PLW PSE PAN PNG PRY PER PHL POL PRT QAT ROU RUS RWA KNA LCA VCT WSM SMR STP SAU SEN SRB SYC SLE SGP SVK SVN SLB SOM ZAF SSD ESP LKA SDN SUR SWE CHE SYR TJK TZA THA TLS TGO TON TTO TUN TUR TKM TUV UGA UKR ARE GBR USA URY UZB VUT VAT VEN VNM YEM ZMB ZWE'.split(' '));
const easy='IND ITA JPN MEX AUS NZL VNM BRA ISL GRC HRV CHL ARG GBR CHN RUS CAN NOR FIN SWE ESP PRT DEU FRA USA ZAF THA CUB LKA KOR IRL IDN MDG NPL PAN'.split(' ');
const medium='POL ROU TUR ETH SDN MNG ECU COL PER VEN BOL KAZ PAK IRN IRQ SAU OMN MYS PHL KHM AUT UGA TZA EGY MAR NAM UKR URY PRY CHE BEL DNK KEN LBY DZA AFG BGD MMR TUN GHA NLD ISR HUN SRB PNG SOM MOZ'.split(' ');
const hard='ARM BFA GUY SUR LVA LTU LUX CZE SVK SVN BGR ALB BIH MKD EST BLR GAB AGO CMR COD COG SEN CIV GIN ZMB ZWE MWI BWA BDI RWA TCD MLI NER NGA LAO MDA GEO AZE BTN UZB TKM TJK KGZ GTM NIC HND CRI BLZ DOM HTI JAM SLV LBN JOR SYR CAF SSD SLE LBR MRT BHR YEM'.split(' ');
const compact=new Set('BFA GUY SUR LVA LTU LUX CZE SVK SVN BGR BIH MKD BLR GAB AGO CMR COG GIN ZMB ZWE BWA BDI RWA TCD MLI NER NGA MDA ARM BTN GTM HND SLV CAF MNE EST HUN AUT UGA URY PRY CHE BEL NAM GHA KHM LSO SWZ SMR VAT AND LIE MCO'.split(' '));
const override={CHN:'China',CZE:'Czechia',TLS:'Timor-Leste',PSE:'Palestine',VAT:'Vatican City',FSM:'Micronesia',TUR:'Türkiye',CPV:'Cabo Verde',COD:'Democratic Republic of the Congo',COG:'Republic of the Congo',SWZ:'Eswatini',KOR:'South Korea',PRK:'North Korea',CIV:"Côte d’Ivoire",TZA:'Tanzania',USA:'United States',BHS:'Bahamas',GMB:'Gambia',BRN:'Brunei',LAO:'Laos'};
const polys=[];
for(let id=0;id<db.readUInt32LE(4);id++){
 const row=db.readUInt16LE(8)+id*db.readUInt16LE(10);
 const get=k=>db.toString('utf8',row+fields[k][0],row+fields[k][0]+fields[k][1]).replace(/\0/g,'').trim();
 const code=({SDS:'SSD',PSX:'PSE'})[get('ADM0_A3')]||get('ADM0_A3');
 const start=shx.readInt32BE(100+id*8)*2+8,count=shp.readInt32LE(start+36),n=shp.readInt32LE(start+40);
 const first=start+44+4*count,indices=Array.from({length:count},(_,i)=>shp.readInt32LE(start+44+i*4)).concat(n),rings=[];
 for(let i=0;i<count;i++){
  const pts=[];let area=0;
  for(let j=indices[i];j<indices[i+1];j++){const x=shp.readDoubleLE(first+j*16),y=shp.readDoubleLE(first+j*16+8);if(pts.length)area+=pts.at(-1)[0]*y-x*pts.at(-1)[1];pts.push([x,y]);}
  rings.push({pts,area:Math.abs(area)});
 }
 rings.sort((a,b)=>b.area-a.area);
 polys.push({code,name:override[code]||get('NAME_EN'),continent:get('CONTINENT'),rings});
}
function bounds(points){const b=[Infinity,Infinity,-Infinity,-Infinity];for(const [x,y] of points){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);}return b;}
// Clip neighboring land before exporting it. The UI applies a narrower mask along the target border.
function clipLand(points){
 for(const [axis,side] of [[0,1],[0,-1],[1,1],[1,-1]]){
   const next=[];let a=points.at(-1);
   for(const b of points){
     const insideA=a[axis]*side<=126,insideB=b[axis]*side<=126;
     if(insideA!==insideB){const t=(126*side-a[axis])/(b[axis]-a[axis]);next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
     if(insideB)next.push(b);a=b;
   }
   points=next;if(points.length===0)return '';
 }
 let d='',last;
 for(const [x,y] of points){if(last&&Math.hypot(x-last[0],y-last[1])<1.25)continue;d+=(last?'L':'M')+x.toFixed(1)+','+y.toFixed(1);last=[x,y];}
 return d+'Z';
}
const out=[];
for(const p of polys.filter(p=>selected.has(p.code))){
 const b=bounds(p.rings[0].pts),ref=(b[0]+b[2])/2,lat=(b[1]+b[3])/2,cos=Math.cos(lat*Math.PI/180);
 const dx=x=>((x-ref+540)%360-180)*cos;
 const near=Math.max(2.5,(b[2]-b[0])*cos,b[3]-b[1]);
 const active=p.rings.filter(r=>r.area>p.rings[0].area*.00008&&Math.abs(dx(r.pts[0][0]))<near*1.65&&Math.abs(r.pts[0][1]-lat)<near*1.65);
 const bb=bounds(active.flatMap(r=>r.pts.map(([x,y])=>[dx(x),y])));
 const cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2,z=210/Math.hypot(bb[2]-bb[0],bb[3]-bb[1]);
 function path(r,clip){let last=null,s='';for(const pt of r.pts){const x=(dx(pt[0])-cx)*z,y=(cy-pt[1])*z;if(clip&&(Math.abs(x)>126||Math.abs(y)>126)){last=null;continue;}if(last&&Math.hypot(x-last[0],y-last[1])<1.25)continue;s+=(last?'L':'M')+x.toFixed(1)+','+y.toFixed(1);last=[x,y];}return s+(clip?'':'Z');}
 let edges='';
 if(compact.has(p.code)){for(const other of polys)if(other!==p)for(const r of other.rings)edges+=clipLand(r.pts.map(pt=>[(dx(pt[0])-cx)*z,(cy-pt[1])*z]));}
 out.push({id:p.code,name:p.name,continent:p.continent,tier:easy.includes(p.code)?0:medium.includes(p.code)?1:hard.includes(p.code)?2:3,path:active.map(r=>path(r,false)).join(''),edges,lon:+ref.toFixed(3),lat:+lat.toFixed(3)});
}
if(out.length!==195)throw Error('Missing '+[...selected].filter(id=>!out.some(c=>c.id===id)));
fs.writeFileSync('data/countries.js','// Natural Earth 1:10m, India viewpoint. Main landmass and nearby islands.\nconst countries = '+JSON.stringify(out)+';\n');


