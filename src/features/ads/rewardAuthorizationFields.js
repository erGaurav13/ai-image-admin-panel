const full=/^ca-app-pub-\d{16}\/\d{1,20}$/;
export function toggleApproval(ids,id,checked){
 return checked?[...new Set([...ids,id])]:ids.filter(x=>x!==id);
}
export const changedApprovals=(before,after)=>JSON.stringify([...before].sort())!==JSON.stringify([...after].sort());
export function approvalPayload(doc,ids,note){
 const changeNote=String(note??'').trim();
 if(!Number.isSafeInteger(doc.revision)||doc.revision<0)throw Error('Reload authorization settings.');
 if(!Array.isArray(ids)||ids.length>50||new Set(ids).size!==ids.length||ids.some(id=>!full.test(id)||!doc.configuredAdUnitIds.includes(id)))throw Error('Approve only valid rewarded ad units currently configured in Ads Master.');
 if(!changedApprovals(doc.approvedAdUnitIds,ids))throw Error('Make an approval change first.');
 if(!changeNote||changeNote.length>300)throw Error('Enter a change note of 1–300 characters.');
 return {revision:doc.revision,approvedAdUnitIds:[...ids].sort(),changeNote};
}
