// 글로벌 심사판(해외 PG 심사용) 첫 스크립트. 모듈보다 먼저 읽혀야 해서 일반 <script>로 부릅니다.
// 같은 도메인(petstarway.com)의 국내판과 브라우저 저장 공간을 나눕니다: 저장 키·IndexedDB 이름 앞에 'pswg:'.
// 국내판 로그인 세션·언어 설정을 읽지도 지우지도 않고, 글로벌판 기록도 국내판에 섞이지 않습니다.
(function(){
 if(window.__pswGlobalBoot)return;window.__pswGlobalBoot=true;
 var NS='pswg:',P=Storage.prototype,get=P.getItem,set=P.setItem,del=P.removeItem,key=P.key,len=Object.getOwnPropertyDescriptor(P,'length').get;
 function own(store){var out=[];for(var i=0;i<len.call(store);i++){var k=key.call(store,i);if(k&&k.indexOf(NS)===0)out.push(k);}return out;}
 P.getItem=function(k){return get.call(this,NS+k);};
 P.setItem=function(k,v){return set.call(this,NS+k,v);};
 P.removeItem=function(k){return del.call(this,NS+k);};
 P.key=function(i){var k=own(this)[i];return k===undefined?null:k.slice(NS.length);};
 P.clear=function(){var ks=own(this);for(var i=0;i<ks.length;i++)del.call(this,ks[i]);};
 Object.defineProperty(P,'length',{configurable:true,get:function(){return own(this).length;}});
 var F=IDBFactory.prototype,open=F.open,drop=F.deleteDatabase;
 F.open=function(name,version){return version===undefined?open.call(this,NS+name):open.call(this,NS+name,version);};
 F.deleteDatabase=function(name){return drop.call(this,NS+name);};
 // 다른 탭 알림(storage 이벤트)의 key 도 'pswg:' 를 뗀 이름으로 보이게(국내판 키 알림은 무시)
 window.addEventListener('storage',function(e){if(e.key&&e.key.indexOf(NS)!==0)e.stopImmediatePropagation();},true);
 try{var kd=Object.getOwnPropertyDescriptor(StorageEvent.prototype,'key');Object.defineProperty(StorageEvent.prototype,'key',{configurable:true,get:function(){var k=kd.get.call(this);return k&&k.indexOf(NS)===0?k.slice(NS.length):k;}});}catch(e){}
})();
