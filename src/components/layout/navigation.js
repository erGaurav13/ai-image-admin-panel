// Pure route helpers keep command palette and breadcrumb tests independent of JSX.
export function findRoute(groups,pathname){
 const aliases={'/poses':'/styles','/users/generated-images':'/users'},target=aliases[pathname]||pathname;
 for(const group of groups){const item=group.items.find(([path])=>path===target);if(item)return {group:group.label,label:pathname==='/poses'?'Poses catalog':pathname==='/users/generated-images'?'User generated images':item[1]};}
 return null;
}
export function searchRoutes(groups,search=''){
 const terms=search.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return groups.flatMap(group=>group.items.map(item=>({group:group.label,item}))).filter(({group,item:[path,label]})=>terms.every(term=>(group+' '+label+' '+path).toLowerCase().includes(term)));
}
export function nextSelection(index,delta,length){return length?((index+delta)%length+length)%length:0;}
