export const number=value=>value==null||!Number.isFinite(value)?'—':new Intl.NumberFormat('en-IN').format(value);
export const percent=value=>value==null||!Number.isFinite(value)?'—':Number(value).toFixed(1)+'%';
export function bytes(value){
  if(value==null||!Number.isFinite(value))return '—';
  if(value<1024)return number(value)+' B';
  const units=['KiB','MiB','GiB','TiB'];
  let n=value/1024,i=0;
  while(n>=1024&&i<units.length-1){n/=1024;i++;}
  return n.toFixed(2)+' '+units[i];
}
export function chartValues(rows,keys){
  const values=rows.flatMap(row=>keys.map(key=>row[key])).filter(v=>Number.isFinite(v)&&v>=0);
  return {max:Math.max(1,...values),available:values.length>0};
}
export function chartSegments(rows,key,point){
  const segments=[];let current=[];
  rows.forEach((row,i)=>{
    if(Number.isFinite(row[key])&&row[key]>=0)current.push(point(i,row[key]));
    else if(current.length){segments.push(current);current=[];}
  });
  if(current.length)segments.push(current);
  return segments;
}
