// The server owns the list; there is intentionally no duplicated static fallback.
export function activeOptions(data,group){
  const rows=data?.[group];
  return Array.isArray(rows)?rows.filter(row=>row?.active===true&&typeof row.value==='string'&&typeof row.label==='string'):[];
}
export function optionsWithSaved(rows,saved=[]){
  const values=new Set(rows.map(row=>row.value));
  return [...rows,...[...new Set(saved.filter(v=>typeof v==='string'&&v.trim()))].filter(value=>!values.has(value)).map(value=>({label:value,value,retired:true}))];
}
export function matchOptions(rows,input){
  const needle=String(input||'').trim().toLowerCase();
  return rows.filter(row=>!needle||row.label.toLowerCase().includes(needle)||row.value.toLowerCase().includes(needle));
}
export function allowedValue(rows,value){return rows.some(row=>row.value===value);}
