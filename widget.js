(function(){
'use strict';
var API='https://chat.robotforush.ir/v1/widget/w_5e5a1164fdd3d8f5a8b2c7aa/chat';
var MAX=500,busy=false,open=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var btn=el('button','cw-btn','💬');btn.type='button';
btn.setAttribute('aria-label','گفتگو با دستیار هوشمند');btn.setAttribute('aria-expanded','false');
var panel=el('section','cw-panel');panel.hidden=true;
panel.setAttribute('role','dialog');panel.setAttribute('aria-label','دستیار هوشمند روبات‌فروش');
var head=el('div','cw-head');head.appendChild(el('b','','دستیار روبات‌فروش'));
var close=el('button','cw-x','✕');close.type='button';close.setAttribute('aria-label','بستن');head.appendChild(close);
var note=el('p','cw-note','این یک دستیار هوش مصنوعی است و ممکن است اشتباه کند. شماره کارت، رمز یا توکن ربات ننویس. ');
var pl=el('a','','حریم خصوصی');pl.href='/privacy/';note.appendChild(pl);
var list=el('div','cw-list');list.setAttribute('aria-live','polite');
var form=el('form','cw-form');
var inp=el('input');inp.type='text';inp.maxLength=MAX;inp.placeholder='سوالت را بنویس…';
inp.setAttribute('aria-label','پیام شما');inp.autocomplete='off';
var send=el('button','cw-send','ارسال');send.type='submit';
form.appendChild(inp);form.appendChild(send);
panel.appendChild(head);panel.appendChild(note);panel.appendChild(list);panel.appendChild(form);
document.body.appendChild(btn);document.body.appendChild(panel);
function add(text,cls){var m=el('div','cw-m '+cls,text);list.appendChild(m);list.scrollTop=list.scrollHeight;return m}
function toggle(v){
  open=v;panel.hidden=!v;btn.hidden=v;btn.setAttribute('aria-expanded',v?'true':'false');
  if(v){if(!list.children.length)add('سلام! درباره‌ی ربات فروشگاهی، ربات نوبت‌دهی یا قیمت‌ها بپرس.','bot');inp.focus()}
  else{btn.focus()}
}
btn.addEventListener('click',function(){toggle(true)});
close.addEventListener('click',function(){toggle(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&open)toggle(false)});
var ERR={400:'پیام معتبر نیست. کوتاه‌تر یا ساده‌تر بنویس.',403:'این دستیار فعلاً در دسترس نیست.',429:'درخواست‌ها زیاد است. چند لحظه صبر کن و دوباره بفرست.'};
form.addEventListener('submit',function(e){
  e.preventDefault();
  var text=inp.value.trim();
  if(!text||busy)return;
  busy=true;send.disabled=true;inp.value='';
  add(text,'me');
  var wait=add('در حال نوشتن…','bot wait');
  var ctl=new AbortController();
  var tm=setTimeout(function(){ctl.abort()},30000);
  fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:text}),signal:ctl.signal})
  .then(function(r){if(!r.ok){var x=new Error('http');x.status=r.status;throw x}return r.json()})
  .then(function(d){
    var c=d&&d.reply&&typeof d.reply.content==='string'?d.reply.content:'';
    wait.textContent=c||'پاسخی دریافت نشد. دوباره امتحان کن.';
    wait.className='cw-m bot';
  })
  .catch(function(err){
    wait.textContent=(err&&ERR[err.status])||'ارتباط برقرار نشد. اینترنت را بررسی کن یا در تلگرام پیام بده.';
    wait.className='cw-m bot err';
  })
  .then(function(){clearTimeout(tm);busy=false;send.disabled=false;inp.focus();list.scrollTop=list.scrollHeight});
});
})();
