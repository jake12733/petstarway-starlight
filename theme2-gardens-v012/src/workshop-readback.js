// History is independent of provider readiness. A capabilities failure must not
// discard successfully stored jobs or imply that a new paid request is safe.
export async function workshopReadback(api){
 const [history,capabilities,payment]=await Promise.allSettled([api('/generation'),api('/capabilities'),api('/payments/capabilities')]);
 return{jobs:history.status==='fulfilled'?history.value.jobs:null,historyError:history.status==='rejected'?history.reason:null,capabilities:capabilities.status==='fulfilled'?capabilities.value:null,capabilitiesError:capabilities.status==='rejected'?capabilities.reason:null,payment:payment.status==='fulfilled'?payment.value:null};
}
