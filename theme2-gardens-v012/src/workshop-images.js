// User-selected JPEG/PNG -> bounded PNG in the browser. No external transfer.
export function validateWorkshopImage(file){
 if(!file||!['image/png','image/jpeg'].includes(file.type))throw Error('JPEG 또는 PNG 사진을 선택해주세요. HEIC는 아직 지원하지 않습니다.');
 if(file.size>12*1024*1024)throw Error('JPEG·PNG 원본은 12MB 이하로 선택해주세요. 저장용 사진은 이 기기에서 2MB 이하 PNG로 조정합니다.');
}
export async function prepareWorkshopImage(file){
 validateWorkshopImage(file);const magic=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(file.type==='image/jpeg'&&(magic[0]!==255||magic[1]!==216))throw Error('실제 JPEG 파일을 선택해주세요.');
 if(file.type==='image/png'&&magic.join(',')!=='137,80,78,71,13,10,26,10')throw Error('실제 PNG 파일을 선택해주세요.');
 let image,release=()=>{};
 try{image=await createImageBitmap(file,{imageOrientation:'from-image'});release=()=>image.close();}
 catch{const url=URL.createObjectURL(file);image=new Image();image.src=url;try{await image.decode();}catch{URL.revokeObjectURL(url);throw Error('사진을 읽지 못했습니다. 원본 선택은 유지했어요.');}release=()=>URL.revokeObjectURL(url);}
 try{const width=image.width||image.naturalWidth,height=image.height||image.naturalHeight;let size=1000;
  while(size>=400){const ratio=Math.min(1,size/Math.max(width,height)),canvas=document.createElement('canvas');canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob&&blob.size<=2*1024*1024)return new File([blob],file.name+'.normalized.png',{type:'image/png'});size=Math.floor(size*.8);}
  throw Error('변환 사진 용량을 줄이지 못했습니다. 원본 선택은 유지했어요.');
 }finally{release();}
}
