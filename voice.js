(() => {
'use strict';
const lines = window.MAGIC_DATA.voices;
let active = null, last = '', generation = 0;
function stop() { generation++; if (active) { active.pause(); active = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function speak(id, opt = {}) {
 if (!lines[id]) return;
 last=id; stop(); if (opt.muted || opt.voiceOff) { opt.duck?.(false); return; }
 const token=generation, audio=new Audio('assets/voice/'+id+'.mp3');
 active=audio; audio.volume=.82;
 const done=()=>{ if(token===generation){active=null;opt.duck?.(false);} };
 const fallback=()=>{ if(token!==generation)return; active=null;
   if ('speechSynthesis' in window) {
     const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ko') && v.localService);
     if(v){const u=new SpeechSynthesisUtterance(lines[id]);u.voice=v;u.lang='ko-KR';u.rate=.9;u.onend=done;u.onerror=done;speechSynthesis.speak(u);return;}
   }
   done();
 };
 audio.addEventListener('ended',done,{once:true});
 audio.addEventListener('error',fallback,{once:true});
 opt.duck?.(true); audio.play().catch(fallback);
}
window.CLOSET_VOICE={speak,stop,busy:()=>!!active&&!active.ended||('speechSynthesis' in window&&speechSynthesis.speaking),last:()=>last,text:id=>lines[id]||''};
})();
