(function(){
var R=window.HLB_ROOT||'./',WA='233552195047',KEY='hlbCart',jq=window.jQuery;
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
function money(n){return '\u20b5'+Number(n).toLocaleString('en-GH',{maximumFractionDigits:2})}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
var items=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function total(){return items.reduce(function(a,i){return a+i.q*i.p},0)}
function count(){return items.reduce(function(a,i){return a+i.q},0)}
function msg(extra){return 'Hello HLB Plux, I would like to order:\n'+items.map(function(i){return i.q+' x '+i.name+' = '+money(i.q*i.p)}).join('\n')+'\nTotal: '+money(total())+(extra||'')}
function draw(){
 var n=count();
 $$('.cart-count').forEach(function(c){c.dataset.count=n;c.textContent=n});
 var box=$('#cart .widget_shopping_cart_content');
 if(box){
  box.innerHTML=n?'<ul class="woocommerce-mini-cart">'+items.map(function(i,x){return '<li><a class="remove" href="#" data-remove="'+x+'" aria-label="Remove '+esc(i.name)+'">\u00d7</a><a href="'+R+i.url.replace(/^\//,'')+'"><img src="'+R+i.img.replace(/^\//,'')+'" alt="'+esc(i.name)+'">'+esc(i.name)+'</a><span class="quantity">'+i.q+' \u00d7 '+money(i.p)+'</span></li>'}).join('')+'</ul><p class="woocommerce-mini-cart__total"><strong>Subtotal:</strong> <span>'+money(total())+'</span></p><p class="woocommerce-mini-cart__buttons"><a class="button btn" href="'+R+'checkout/">Checkout</a><a class="button btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(msg())+'">Order on WhatsApp</a></p>':'<p class="woocommerce-mini-cart__empty-message">No products in the cart.</p>';
 }
 var cp=$('#cart-page');
 if(cp){cp.innerHTML=n?'<table class="price-table"><tbody>'+items.map(function(i,x){return '<tr><th scope="row"><a href="'+R+i.url.replace(/^\//,'')+'">'+esc(i.name)+'</a></th><td><label class="sr" for="q'+x+'">Quantity</label><input id="q'+x+'" type="number" min="1" value="'+i.q+'" data-qty="'+x+'" style="width:64px"></td><td>'+money(i.q*i.p)+'</td><td><a href="#" data-remove="'+x+'" aria-label="Remove '+esc(i.name)+'">Remove</a></td></tr>'}).join('')+'<tr><th scope="row">Total</th><td></td><td><b>'+money(total())+'</b></td><td></td></tr></tbody></table><p><a class="btn" href="'+R+'checkout/">Go to checkout</a> <a class="btn btn-line" href="'+R+'shop/">Keep shopping</a></p>':'<p>Your cart is empty.</p><p><a class="btn" href="'+R+'shop/">Browse the shop</a></p>'}
 var tb=$('.pv-lines');
 if(tb)tb.innerHTML=n?items.map(function(i){return '<tr><th scope="row">'+i.q+' x '+esc(i.name)+'</th><td>'+money(i.q*i.p)+'</td></tr>'}).join('')+'<tr><th scope="row">Total</th><td><b>'+money(total())+'</b></td></tr>':'<tr><th scope="row">Your cart is empty.</th><td></td></tr>';
}
function add(it,btn){
 var f=items.filter(function(i){return i.key===it.key})[0];
 if(f)f.q+=it.q;else items.push(it);
 save();draw();
 if(jq&&btn)jq(document.body).trigger('added_to_cart',[null,null,jq(btn)]);
}
function fromCard(a){
 var li=a.closest('li.product');if(!li)return null;
 var pr=li.querySelector('.price ins .amount')||li.querySelector('.price .amount'),img=li.querySelector('img'),lk=li.querySelector('a.woocommerce-LoopProduct-link');
 var id=a.dataset.add||a.dataset.buy;
 return {key:'p'+id,id:id,name:li.querySelector('.woocommerce-loop-product__title').textContent.trim(),p:parseFloat(pr.textContent.replace(/[^0-9.]/g,'')),q:1,
  img:(img.getAttribute('src')||'').replace(/^(\.\.\/)+|^\.\//,'/').replace(/^([^/])/,'/$1'),url:'/'+lk.getAttribute('href').replace(/^(\.\.\/)+|^\.\//,'')};
}
document.addEventListener('click',function(e){
 var rm=e.target.closest('[data-remove]');
 if(rm){e.preventDefault();items.splice(+rm.dataset.remove,1);save();draw();return}
 var a=e.target.closest('a[data-add],a[data-buy]');
 if(a&&a.closest('li.product')){
  if(a.classList.contains('product_type_variable')||/select options/i.test(a.textContent))return;
  e.preventDefault();e.stopImmediatePropagation();
  var it=fromCard(a);if(!it)return;
  if(a.dataset.buy){add(it);location.href=R+'checkout/';return}
  add(it,a);
 }
},true);
document.addEventListener('change',function(e){
 var q=e.target.closest&&e.target.closest('[data-qty]');
 if(q){items[+q.dataset.qty].q=Math.max(1,parseInt(q.value,10)||1);save();draw();return}
 var vs=e.target.closest&&e.target.closest('.variations select');if(vs)variation(vs.closest('form'));
});
function variation(f){
 var vd=JSON.parse(f.getAttribute('data-product_variations')||'[]'),sel=$$('.variations select',f),pick=null;
 vd.forEach(function(v){if(sel.every(function(s){var a=v.attributes[s.name]||v.attributes['attribute_'+s.id];return s.value&&(a===''||a===s.value)}))pick=v});
 var box=$('.pv-vprice',f);if(!box){box=document.createElement('p');box.className='pv-vprice';box.style.cssText='font:750 1.5rem var(--body);margin:0 0 12px';f.insertBefore(box,f.firstChild)}
 box.textContent=pick?money(pick.display_price):'';return pick;
}
document.addEventListener('submit',function(e){
 var f=e.target;
 if(f.matches('form.cart')){
  e.preventDefault();
  var root=f.closest('.product')||document,nm=$('.product_title',root).textContent.trim(),amt=$('.summary .price ins .amount',root)||$('.summary .price .amount',root),
  img=$('.woocommerce-product-gallery img',root),id=(f.querySelector('[name=add-to-cart]')||{}).value,p=amt?parseFloat(amt.textContent.replace(/[^0-9.]/g,'')):0,key='p'+id;
  if($('.variations',f)){var v=variation(f);if(!v){var s=$$('.variations select',f).filter(function(x){return!x.value})[0];if(s)s.focus();return}p=v.display_price;nm=nm+' - '+$$('.variations select',f).map(function(s){return s.value}).join(', ');key='v'+v.variation_id}
  var q=parseInt((f.querySelector('input.qty')||{}).value,10)||1;
  var it={key:key,id:id,name:nm,p:p,q:q,img:img?img.getAttribute('src').replace(/^(\.\.\/)+|^\.\//,'/').replace(/^([^/])/,'/$1'):'/wp-content/themes/hlbplux/assets/img/emblem-512.png',url:location.pathname};
  var sub=e.submitter;
  add(it,$('.single_add_to_cart_button',f));
  if(sub&&sub.name==='hlb_buy'){location.href=R+'checkout/'}
  return;
 }
 if(f.matches('.pv-checkout')){
  e.preventDefault();if(!items.length)return;var o=f.elements;
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg('\nName: '+o.who.value+'\nPhone: '+o.phone.value+'\nLocation: '+o.place.value+(o.note.value?'\nNote: '+o.note.value:''))),'_blank','noopener');
  var m=$('.pvmsg',f)||f.appendChild(document.createElement('p'));m.className='pvmsg';m.textContent='WhatsApp is opening with your order. Send the message there to place it.';
  return;
 }
 if(f.matches('.contact-form')){
  e.preventDefault();var o=f.elements;
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent('Hello HLB Plux, my name is '+o.name.value+' ('+o.reach.value+'). '+o.message.value),'_blank','noopener');return;
 }
},true);
/* contact page: start the message from a service link */
(function(){var m=$('.contact-form textarea');if(!m||m.value)return;var s=new URLSearchParams(location.search).get('service');if(!s)return;m.value='Hello, I would like to book: '+s.replace(/-/g,' ')+'.'})();
/* search */
var PRODUCTS=null;
function products(cb){if(PRODUCTS)return cb(PRODUCTS);fetch(R+'products.json').then(function(r){return r.json()}).then(function(d){PRODUCTS=d;cb(d)}).catch(function(){cb([])})}
function tokens(q){return q.toLowerCase().split(/[^a-z0-9.+]+/).filter(Boolean)}
function stem(w){return w.length>3?w.replace(/(es|s)$/,''):w}
function hay(p){return (p.n+' '+p.s.join(' ')+' '+p.c.join(' ')+' '+p.b+' '+p.d).toLowerCase()}
function lev(a,b){var m=[],i,j;for(i=0;i<=a.length;i++)m[i]=[i];for(j=0;j<=b.length;j++)m[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]}
function find(q,all){
 var t=tokens(q);if(!t.length)return {list:[],fixed:null};
 var brands={};all.forEach(function(p){if(p.b)brands[p.b.toLowerCase()]=1});
 var br=t.filter(function(w){return brands[w]})[0],rest=t.filter(function(w){return w!==br});
 function run(ws){return all.filter(function(p){if(br&&p.b.toLowerCase()!==br)return false;var h=p._h||(p._h=hay(p));return ws.every(function(w){return h.indexOf(w)>-1||h.indexOf(stem(w))>-1})}).sort(function(a,b){var an=a.n.toLowerCase(),bn=b.n.toLowerCase();var as=ws.every(function(w){return an.indexOf(stem(w))>-1})?0:1,bs=ws.every(function(w){return bn.indexOf(stem(w))>-1})?0:1;return as-bs})}
 var list=run(rest);if(list.length||!rest.length)return {list:list,fixed:null};
 var vocab={};all.forEach(function(p){tokens(p.n+' '+p.c.join(' ')+' '+p.b).forEach(function(w){vocab[w]=1})});
 var fx=rest.map(function(w){if(vocab[w])return w;var best=w,bd=3;Object.keys(vocab).forEach(function(v){if(Math.abs(v.length-w.length)>2)return;var d=lev(w,v);if(d<bd){bd=d;best=v}});return bd<=(w.length>5?2:1)?best:w});
 list=run(fx);return {list:list,fixed:list.length?(br?br+' ':'')+fx.join(' '):null};
}
function card(p){
 var variable=p.t==='variable',price='<span class="price"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">\u20b5</span>'+p.p+'</bdi></span></span>';
 return '<li class="product type-product"><a href="'+R+p.u.replace(/^\//,'')+'" class="woocommerce-LoopProduct-link woocommerce-loop-product__link"><img width="300" height="300" loading="lazy" src="'+R+p.i.replace(/^\//,'')+'" class="wp-post-image" alt="'+esc(p.n)+(p.b?' by '+esc(p.b):'')+'"><span class="card-cat">'+esc(p.c[0]||'')+'</span><h2 class="woocommerce-loop-product__title">'+esc(p.n)+'</h2>'+(variable?'<span class="price">From '+price.replace('<span class="price">','').replace(/<\/span>$/,'')+'</span>':price)+'</a>'+(variable?'<a href="'+R+p.u.replace(/^\//,'')+'" class="button product_type_variable">Select options</a>':'<a href="'+R+p.u.replace(/^\//,'')+'" class="button product_type_simple add_to_cart_button" data-add="'+p.id+'" rel="nofollow">Add to cart</a>')+'</li>'}
var res=$('#search-results');
if(res){
 var q=new URLSearchParams(location.search).get('s')||'';var inp=$('#s');if(inp)inp.value=q;
 document.title=(q?'Search results for '+q:'Search')+' | HLB Plux Enterprise';
 products(function(all){
  var r=find(q,all),h=$('#search-title');if(h)h.textContent=q?'Search results for \u201c'+q+'\u201d':'Search the shop';
  if(!q){res.innerHTML='<p>Type what you need in the search box above.</p>';return}
  if(!r.list.length){res.innerHTML='<p class="search-none">No match for \u201c'+esc(q)+'\u201d. Try another word, <a href="'+R+'shop/">browse the shop</a> or <a href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hello HLB Plux, do you have '+q+'?')+'">ask us on WhatsApp</a>.</p>';return}
  res.innerHTML=(r.fixed?'<p class="search-fix">Showing results for <b>'+esc(r.fixed)+'</b></p>':'')+'<p>'+r.list.length+' product'+(r.list.length>1?'s':'')+' found</p><div class="woocommerce"><ul class="products columns-4">'+r.list.map(card).join('')+'</ul></div>';
 });
}
/* live suggestions */
var inp=$('#s'),sug=$('.suggest'),tm;
if(inp&&sug)inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){var q=inp.value.trim();sug.textContent='';if(q.length<2){sug.hidden=true;return}
 products(function(all){var r=find(q,all).list.slice(0,6);if(!r.length){sug.textContent='No match yet. Try another word.';sug.hidden=false;return}
  r.forEach(function(p){var a=document.createElement('a'),i=document.createElement('img'),s=document.createElement('span'),b=document.createElement('b');a.href=R+p.u.replace(/^\//,'');i.src=R+p.i.replace(/^\//,'');i.alt=p.n;s.textContent=p.n;b.textContent=(p.t==='variable'?'From ':'')+money(p.p);a.append(i,s,b);sug.appendChild(a)});sug.hidden=false})},120)});
draw();
})();
