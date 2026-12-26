// Individual item activation is independent of the Category Master.
export const isActive=row=>Number(row?.active)===1;
export const isVisible=row=>isActive(row)&&Number(row?.categoryActive)===1;
export const nextActivation=row=>isActive(row)?0:1;
export function matchesActivation(row,filter){
 return filter==='all'||(filter==='active'&&isActive(row))||(filter==='inactive'&&!isActive(row));
}
