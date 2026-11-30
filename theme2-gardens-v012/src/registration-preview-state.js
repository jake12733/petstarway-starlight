export function registrationPreviewState(){
 let cached=null,revision=0;
 return{
  capture(owner,slotId,value){cached={owner,slotId,value:{...value},revision:++revision};return cached;},
  matching(owner,slotId){return owner&&cached?.owner===owner&&cached.slotId===slotId?cached:null;},
  current(snapshot,owner,slotId){return snapshot===cached&&!!this.matching(owner,slotId);},
  clear(){cached=null;revision++;}
 };
}
