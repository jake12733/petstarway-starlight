// Only obsolete requests are normal cancellations. Current-scope errors remain failures.
export function toyLoadScope(read) {
 const initial=read();
 return ()=>{const now=read();return initial.every((value,i)=>Object.is(value,now[i]));};
}
export function requireToyScope(current){
 if(!current()){const error=new Error('Toy view changed');error.name='AbortError';error.toyViewCancelled=true;throw error;}
}
export function expectedToyCancellation(error,current){return error?.toyViewCancelled===true||!current();}
