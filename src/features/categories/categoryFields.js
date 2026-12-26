export const normalizeCategory=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
export function categoryOptions(rows,value,allowInactive=false){
 return rows.filter(row=>Number(row.active)===1||(allowInactive&&Number(row.id)===Number(value)));
}
export function categorySelection(row){return row?{categoryId:row.id,category:row.name}:{categoryId:null,category:''};}
