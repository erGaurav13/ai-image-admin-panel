export const CATEGORY_TYPE={STYLE:1,POSE:2};
export const categoryTypeLabel=type=>({1:'Style',2:'Pose'}[type]||'Unclassified');
export const categoryTypeForKind=kind=>kind==='poses'||kind==='pose'?2:1;
export const normalizeCategory=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
export function categoryOptions(rows,value,allowInactive=false,categoryType){
 return rows.filter(row=>(categoryType===undefined||row.categoryType===categoryType)&&(Number(row.active)===1||(allowInactive&&Number(row.id)===Number(value))));
}
export function categorySelection(row){return row?{categoryId:row.id,category:row.name}:{categoryId:null,category:''};}
