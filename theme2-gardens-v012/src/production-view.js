export function productionJobsForView(jobs,{history=false,currentRequestId=null}={}){return history?jobs:currentRequestId?jobs.filter(j=>j.requestId===currentRequestId):[];}
export function resumableProduction(jobs,pending){return pending?jobs.find(j=>j.requestId===pending.requestId&&['QUEUED','PROCESSING','RETRYING','FAILED'].includes(j.status)):null;}
export function previousCompletedRequest(jobs,pending,currentRequestId){return !!pending&&pending.requestId!==currentRequestId&&jobs.some(j=>j.requestId===pending.requestId&&j.status==='COMPLETED');}
