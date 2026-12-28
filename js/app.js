'use strict';
/* Static public build: no server code, no user data leaves the browser.
   All user-derived strings are inserted with textContent (XSS-safe). */
var lookup = {}, hindiGloss = {};
function logLine(text){var d=document.getElementById('debugger');var div=document.createElement('div');div.textContent=text;d.insertBefore(div,d.firstChild);}
function setDebug(text){document.getElementById('debugger').textContent=text;}

/* ---------- English: blocked words + light lemmatizer (JS port) ---------- */
var BLOCKED={am:1,are:1,is:1,was:1,were:1,be:1,being:1,been:1,have:1,has:1,had:1,does:1,did:1,could:1,should:1,would:1,can:1,shall:1,will:1,may:1,might:1,must:1,let:1,the:1,a:1,an:1};
var IRREG={children:'child',men:'man',women:'woman',people:'people',went:'go',gone:'go',better:'good',best:'good',teeth:'tooth',feet:'foot',mice:'mouse',geese:'goose',ran:'run',saw:'see',ate:'eat',took:'take',gave:'give',wrote:'write',spoke:'speak',bought:'buy',brought:'bring',thought:'think',taught:'teach',caught:'catch',found:'find',left:'leave',felt:'feel',kept:'keep',slept:'sleep',met:'meet',paid:'pay',said:'say',made:'make',came:'come',knew:'know',grew:'grow',drove:'drive',broke:'break',chose:'choose',forgot:'forget',began:'begin',drank:'drink',sang:'sing',sat:'sit',stood:'stand',won:'win',lost:'lose',heard:'hear',held:'hold',read:'read',studies:'study',news:'news'};
function lemmaEn(w){
  if(IRREG[w])return IRREG[w];
  var cands=[];
  if(/ies$/.test(w)&&w.length>4)cands.push(w.slice(0,-3)+'y');
  if(/ing$/.test(w)&&w.length>5){var b=w.slice(0,-3);cands.push(b,b+'e');if(/(.)\1$/.test(b))cands.push(b.slice(0,-1));}
  if(/ed$/.test(w)&&w.length>4){var b2=w.slice(0,-2);cands.push(b2,b2+'e',w.slice(0,-1));if(/(.)\1$/.test(b2))cands.push(b2.slice(0,-1));}
  if(/(ses|xes|zes|ches|shes)$/.test(w))cands.push(w.slice(0,-2));
  if(/es$/.test(w)&&w.length>3)cands.push(w.slice(0,-2),w.slice(0,-1));
  if(/s$/.test(w)&&!/ss$/.test(w)&&w.length>3)cands.push(w.slice(0,-1));
  if(/ly$/.test(w)&&w.length>4)cands.push(w.slice(0,-2));
  if(/er$/.test(w)&&w.length>4)cands.push(w.slice(0,-2),w.slice(0,-1));
  if(/est$/.test(w)&&w.length>5)cands.push(w.slice(0,-3));
  for(var i=0;i<cands.length;i++)if(lookup[cands[i]])return cands[i];
  if(lookup[w])return w;
  return cands.length?cands[0]:w;
}
function englishGloss(text){
  return text.toLowerCase().replace(/[^a-z0-9]+/g,' ').split(/\s+/).filter(Boolean)
    .filter(function(w){return !BLOCKED[w];}).map(lemmaEn).slice(0,60);
}

/* ---------- Hindi: gloss dictionary + suffix stem + transliteration ---------- */
var DROP={'है':1,'हो':1,'था':1,'थी':1,'थे':1,'रह':1,'रहा':1,'रही':1,'रहे':1,'चाहिए':1,'सक':1,'का':1,'की':1,'के':1,'में':1,'पर':1,'से':1,'को':1,'ने':1,'और':1,'भी':1,'ही':1,'तो':1,'एक':1,'हैं':1,'हूँ':1,'था।':1};
var SUFFIXES=['रहा','रही','रहे','ता','ती','ते','ना','नी','ने','या','यी','ये','कर','गा','गी','गे','ओ','एं','ए'];
var CONS={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','क़':'q','ख़':'kh','ग़':'g','ज़':'z','ड़':'d','ढ़':'dh','फ़':'f'};
var VOWEL={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au'};
var MATRA={'ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ँ':'n','ः':'h','्':''};
function transliterate(word){
  var out='',i=0;
  while(i<word.length){
    var pair=word.substr(i,2),ch=word[i];
    if(CONS[pair]){out+=CONS[pair];i+=2;if(i>=word.length||!(word[i] in MATRA))out+='a';continue;}
    if(CONS[ch]){out+=CONS[ch];if(i+1>=word.length||!(word[i+1] in MATRA))out+='a';}
    else if(VOWEL[ch])out+=VOWEL[ch];
    else if(ch in MATRA)out+=MATRA[ch];
    else if(/[0-9]/.test(ch))out+=ch;
    i++;
  }
  return out;
}
function hindiPlay(text){
  var words=text.replace(/[।|,;:!?()"']/g,' ').split(/\s+/).filter(Boolean).slice(0,60);
  var play=[],gloss=[];
  words.forEach(function(word){
    if(DROP[word])return;
    var sign=hindiGloss[word];
    if(!sign){for(var i=0;i<SUFFIXES.length;i++){var s=SUFFIXES[i];
      if(word.length>s.length&&word.slice(-s.length)===s&&hindiGloss[word.slice(0,-s.length)]){sign=hindiGloss[word.slice(0,-s.length)];break;}}}
    if(sign&&lookup[sign]){gloss.push(sign);play.push({sign:sign,label:word+' ('+sign+')'});}
    else if(lookup[word]){gloss.push(word);play.push({sign:word,label:word});}
    else{var latin=transliterate(word);if(latin.length>3&&latin.slice(-1)==='a')latin=latin.slice(0,-1);
      gloss.push('fingerspell:'+latin);
      latin.split('').forEach(function(ch){if(lookup[ch.toUpperCase()])play.push({sign:ch.toUpperCase(),label:word+' · '+ch.toUpperCase()});});}
  });
  return {gloss:gloss,play:play};
}

/* ---------- Player (shared) ---------- */

/* ---------- Curated content: every sign below is verified against data/signs.json at runtime ---------- */
var CATEGORIES={
 'Greetings & daily':['hello','namaste','welcome','thankyou','please','sorry','yes','no','morning','evening','night','howareyou','yournamewhat'],
 'Family & people':['mother','father','brother','child','children','boy','girl','man','woman','teacher','student','doctor','person'],
 'School & learning':['school','college','university','classroom','blackboard','book','notebook','read','write','learn','teach','exam','question','answer','class','library','education','understand','word','sentence','languages','Computer','science','english','hindi'],
 'Home & food':['home','house','water','food','eat','drink','bread','fruit','apple','mango','ball','play','dance','sleep'],
 'Places & travel':['village','mumbai','bus','train','car','market','office','railway_station','autorickshaw'],
 'Time & numbers':['today','tomorrow','yesterday','day','hour','time','one','two','three','four','six','seven','eight','nine','ten','hundred'],
 'Actions':['go','come','see','eat','drink','read','write','play','work','sleep','run','speak','learn','teach','understand'],
 'Feelings & describing':['hhappy','sad','angry','afraid','love','like','bad','beautiful','hungry','thirsty','red','blue','green','black','white','yellow','big','small','old','slow'],
 'Nature & health':['tree','bird','Rain','Diwali','doctor','medicine','fever','sick','health','hand','head','body']
};
var EXAMPLES=[
 {lang:'en',title:'Greeting',text:'Hello, how are you?',signs:['hello','howareyou']},
 {lang:'en',title:'At school',text:'Student reads a book at school.',signs:['student','school','book','read']},
 {lang:'en',title:'Teacher and question',text:'Teacher, please answer my question.',signs:['teacher','please','question','answer']},
 {lang:'en',title:'Family at home',text:'Mother and father are at home.',signs:['mother','father','home']},
 {lang:'en',title:'Learning together',text:'We learn English and Hindi.',signs:['we','learn','english','hindi']},
 {lang:'en',title:'Going to market',text:'Today we go to the market by bus.',signs:['today','we','go','market','bus']},
 {lang:'hi',title:'स्कूल में',text:'नमस्ते, छात्र स्कूल में किताब पढ़ता है।'},
 {lang:'hi',title:'शिक्षक से प्रश्न',text:'शिक्षक, कृपया सवाल का उत्तर।'},
 {lang:'hi',title:'घर और परिवार',text:'माँ और पिता घर में हैं।'},
 {lang:'hi',title:'आज का काम',text:'आज हम बाज़ार जाते हैं।'},
 {lang:'hi',title:'रंग और फल',text:'लाल सेब और पीला आम।'},
 {lang:'hi',title:'धन्यवाद',text:'धन्यवाद, मैं खुश हूँ।'}
];
var signKeys=[],lastSequence=[],queue=[],queueTimer=null,currentItem=null,playToken=0;
var favorites=new Set(JSON.parse(localStorage.getItem('isl-favorites')||'[]'));
var historyItems=JSON.parse(localStorage.getItem('isl-history')||'[]');
var dictState={query:'',category:'',filter:'all',letter:'',shown:48};
function $(id){return document.getElementById(id);}
function pretty(sign){return sign.replace(/ \(Case Conflict\)$/,'').replace(/[_-]+/g,' ').replace(/^hhappy$/,'happy').replace(/^thankyou$/,'thank you').replace(/^howareyou$/,'how are you').replace(/^yournamewhat$/,'what is your name');}
function isFallback(sign){return lookup[sign]&&lookup[sign].indexOf('<hns_sign')!==-1&&typeof XSLTProcessor==='undefined';}
function saveLocal(){localStorage.setItem('isl-favorites',JSON.stringify(Array.from(favorites)));localStorage.setItem('isl-history',JSON.stringify(historyItems.slice(0,30)));}
function setStatus(t){$('queueStatus').textContent=t;}
function renderChips(items,activeIndex){
  var box=$('glossChips');box.textContent='';
  if(!items.length){box.innerHTML='<span class="muted">Your signs will appear here.</span>';return;}
  items.forEach(function(item,i){var s=document.createElement('span');s.className='chip'+(i===activeIndex?' active':i<activeIndex?' done':'');s.textContent=item.label;box.appendChild(s);});
}
function applySpeed(){
  var target=parseInt($('speed').value,10),reset=document.querySelector('.bttnSpeedReset'),up=document.querySelector('.bttnSpeedUp'),down=document.querySelector('.bttnSpeedDown');
  if(!reset||!up||!down)return;reset.click();
  for(var i=0;i<Math.abs(target);i++)(target>0?up:down).click();
  logLine('Speed set to '+$('speed').selectedOptions[0].textContent+'.');
}
function stopPlayback(message){
  playToken++;queue=[];currentItem=null;avatarbusy=false;
  document.querySelectorAll('.example-card.playing').forEach(function(c){c.classList.remove('playing');});
  if(queueTimer)clearInterval(queueTimer);queueTimer=null;
  $('stop').disabled=true;setStatus(message||'Stopped');renderChips(lastSequence,-1);
}
function playSignSequence(items,sourceText,lang){
  items=(items||[]).filter(function(x){return x&&x.sign;});
  if(!items.length){setStatus('No signs found');logLine('No signs found for that text.');return;}
  stopPlayback('Playing…');lastSequence=items.slice();queue=items.slice();
  var np=$('nowPlaying');if(np)np.textContent=sourceText||(items.length===1&&items[0].label==='?'?'Quiz — watch the sign':items.map(function(x){return x.label;}).join(' → '));
  $('replay').disabled=false;$('stop').disabled=false;renderChips(lastSequence,0);
  if(sourceText)addHistory(sourceText,lang||'en');
  var token=playToken,index=0,busySince=0,lastEnd=0;applySpeed();
  queueTimer=setInterval(function(){
    if(token!==playToken)return;
    if(avatarbusy&&busySince&&Date.now()-busySince>12000){logLine('Sign timed out, moving on.');avatarbusy=false;busySince=0;}
    if(!queue.length&&!avatarbusy){clearInterval(queueTimer);queueTimer=null;$('stop').disabled=true;setStatus('Finished');renderChips(lastSequence,lastSequence.length);$('currentWord').textContent='Finished';document.querySelectorAll('.example-card.playing').forEach(function(c){c.classList.remove('playing');});return;}
    if(avatarbusy){lastEnd=Date.now();
      var se=document.querySelector('.statusExtra'),err=se?se.value||'':'';
      if(err.indexOf('invalid')!==-1){logLine('Error: '+err);avatarbusy=false;}
      return;
    }
    if(!queue.length)return;
    if(lastEnd&&Date.now()-lastEnd<300)return; /* brief hold between signs for clear transitions */
    var item=queue.shift();currentItem=item;renderChips(lastSequence,index);index++;
    setStatus('Playing '+index+' of '+lastSequence.length);logLine('Playing sign: '+item.label);
    if(!lookup[item.sign]||isFallback(item.sign)){
      logLine('Playing fingerspelling for: '+item.sign);
      var letters=item.sign.replace(/[^a-z]/gi,'').toUpperCase().split('').filter(function(ch){return lookup[ch];})
        .map(function(ch){return{sign:ch,label:item.label+' · '+ch};});
      lastSequence.splice.apply(lastSequence,[index,0].concat(letters));
      queue=letters.concat(queue);renderChips(lastSequence,index);return;
    }
    avatarbusy=true;busySince=Date.now();$('currentWord').textContent=item.label;
    var ta=document.querySelector('.txtaSiGMLText'),bp=document.querySelector('.bttnPlaySiGMLText');
    if(ta&&bp){ta.value=lookup[item.sign];bp.click();}else{avatarbusy=false;logLine('Avatar player is still loading.');}
  },350);
}
function playEnglish(text,record){
  var input=(text||'').trim().slice(0,500);if(!input)return;
  var gloss=englishGloss(input);logLine('English gloss: '+gloss.join(' '));
  playSignSequence(gloss.map(function(w){return{sign:w,label:pretty(w)};}),record?input:null,'en');
}
function playHindi(text,record){
  var input=(text||'').trim().slice(0,500);if(!input)return;
  var result=hindiPlay(input);logLine('Hindi gloss: '+result.gloss.join(' '));
  playSignSequence(result.play,record?input:null,'hi');
}
function addHistory(text,lang){
  historyItems=historyItems.filter(function(x){return !(x.text===text&&x.lang===lang);});
  historyItems.unshift({text:text,lang:lang,at:Date.now()});historyItems=historyItems.slice(0,30);saveLocal();renderSaved();
}
function toggleFavorite(value){
  if(favorites.has(value))favorites.delete(value);else favorites.add(value);
  saveLocal();renderSaved();renderDictionary();renderCategories();
}
function savedItem(text,lang,isFav){
  var row=document.createElement('div');row.className='saved-item';
  var span=document.createElement('span');span.textContent=(lang==='hi'?'हिंदी · ':'English · ')+text;row.appendChild(span);
  var play=document.createElement('button');play.type='button';play.textContent='▶ Play';
  play.addEventListener('click',function(){switchTab(lang);if(lang==='hi'){$('transliterateTextarea').value=text;playHindi(text,false);}else{$('engtext').value=text;playEnglish(text,false);}});
  row.appendChild(play);
  if(isFav){var rm=document.createElement('button');rm.type='button';rm.textContent='Remove';rm.setAttribute('aria-label','Remove favorite '+text);rm.addEventListener('click',function(){toggleFavorite(lang+':'+text);});row.appendChild(rm);}
  return row;
}
function renderSaved(){
  var fav=$('favoritesList'),his=$('historyList');fav.textContent='';his.textContent='';
  var favTexts=Array.from(favorites).filter(function(x){return x.indexOf(':')>0;});
  if(!favTexts.length)fav.innerHTML='<p class="muted">Save a sentence or star a sign.</p>';
  favTexts.forEach(function(x){var p=x.split(':');fav.appendChild(savedItem(p.slice(1).join(':'),p[0],true));});
  if(!historyItems.length)his.innerHTML='<p class="muted">Played sentences will appear here.</p>';
  historyItems.slice(0,10).forEach(function(x){his.appendChild(savedItem(x.text,x.lang,false));});
}
function switchTab(lang){
  var en=lang==='en';
  $('tab-en').setAttribute('aria-selected',en);$('tab-hi').setAttribute('aria-selected',!en);
  $('tab-en').tabIndex=en?0:-1;$('tab-hi').tabIndex=en?-1:0;
  $('panel-en').hidden=!en;$('panel-hi').hidden=en;
}
function renderExamples(){
  var grid=$('exampleGrid');grid.textContent='';
  EXAMPLES.forEach(function(ex){
    var signs=ex.lang==='en'?ex.signs.filter(function(s){return lookup[s];}):hindiPlay(ex.text).play.map(function(x){return x.sign;});
    if(!signs.length)return;
    var card=document.createElement('article');card.className='example-card';
    var badge=document.createElement('span');badge.className='lang-badge';badge.textContent=ex.lang==='hi'?'हिंदी example':'English example';
    var h=document.createElement('h3');h.textContent=ex.title;
    var p=document.createElement('p');p.textContent=ex.text;if(ex.lang==='hi')p.lang='hi';
    var gloss=document.createElement('p');gloss.className='hint';gloss.textContent='Signs: '+signs.map(pretty).join(' → ');
    var b=document.createElement('button');b.type='button';b.className='primary';b.textContent='▶ Play example';
    b.addEventListener('click',function(){
      document.querySelectorAll('.example-card.playing').forEach(function(c){c.classList.remove('playing');});
      b.textContent='▶ Playing on avatar →';
      setTimeout(function(){b.textContent='▶ Play example';},2500);
      switchTab(ex.lang);
      if(ex.lang==='hi'){$('transliterateTextarea').value=ex.text;updateCounts();playHindi(ex.text,true);}
      else{$('engtext').value=ex.text;updateCounts();playSignSequence(signs.map(function(s){return{sign:s,label:pretty(s)};}),ex.text,'en');}
      card.classList.add('playing');

    });
    card.append(badge,h,p,gloss,b);grid.appendChild(card);
  });
}
function signButton(sign){
  var wrap=document.createElement('span');wrap.className='sign-chip';
  var play=document.createElement('button');play.type='button';play.textContent='▶ '+pretty(sign);
  play.setAttribute('aria-label','Play sign '+pretty(sign));
  play.addEventListener('click',function(){playSignSequence([{sign:sign,label:pretty(sign)}],null,'en');});
  var add=document.createElement('button');add.type='button';add.className='add';add.textContent='+';add.title='Add to English box';add.setAttribute('aria-label','Add '+pretty(sign)+' to English box');
  add.addEventListener('click',function(){$('engtext').value=($('engtext').value.trim()+' '+pretty(sign)).trim();updateCounts();add.textContent='✓';setTimeout(function(){add.textContent='+';},1200);});
  wrap.append(play,add);return wrap;
}
function renderCategories(){
  var grid=$('categoryGrid');grid.textContent='';
  Object.keys(CATEGORIES).forEach(function(name){
    var signs=CATEGORIES[name].filter(function(s){return lookup[s];});if(!signs.length)return;
    var card=document.createElement('article');card.className='category';
    var h=document.createElement('h3');h.textContent=name+' ('+signs.length+')';card.appendChild(h);
    var box=document.createElement('div');box.className='sign-buttons';
    signs.forEach(function(s){box.appendChild(signButton(s));});card.appendChild(box);grid.appendChild(card);
  });
}
function categoryOf(sign){
  var found=[];Object.keys(CATEGORIES).forEach(function(name){if(CATEGORIES[name].indexOf(sign)!==-1)found.push(name);});
  return found.join(', ');
}
function filteredSigns(){
  var q=dictState.query.trim().toLowerCase();
  return signKeys.filter(function(sign){
    if(dictState.category&&CATEGORIES[dictState.category].indexOf(sign)===-1)return false;
    if(dictState.filter==='favorites'&&!favorites.has('sign:'+sign))return false;
    if(dictState.filter==='letters'&&!/^[a-z0-9]$/i.test(sign))return false;
    if(dictState.letter&&sign[0].toUpperCase()!==dictState.letter)return false;
    if(q&&sign.toLowerCase().indexOf(q)===-1&&pretty(sign).toLowerCase().indexOf(q)===-1)return false;
    return true;
  }).sort(function(a,b){
    if(q){var ae=a.toLowerCase()===q?0:a.toLowerCase().indexOf(q)===0?1:2,be=b.toLowerCase()===q?0:b.toLowerCase().indexOf(q)===0?1:2;if(ae!==be)return ae-be;}
    return pretty(a).localeCompare(pretty(b));
  });
}
function renderDictionary(){
  if(!signKeys.length)return;
  var all=filteredSigns(),grid=$('dictGrid');grid.textContent='';
  $('dictSummary').textContent=all.length.toLocaleString()+' of '+signKeys.length.toLocaleString()+' signs shown';
  if(!all.length){grid.innerHTML='<p class="muted">No signs match. Try another spelling.</p>';}
  all.slice(0,dictState.shown).forEach(function(sign){
    var card=document.createElement('article');card.className='dict-card';
    var h=document.createElement('h3');h.textContent=pretty(sign);
    var small=document.createElement('small');small.textContent=categoryOf(sign)||(isFallback(sign)?'Fingerspelling fallback in Chrome':'Database sign');
    var actions=document.createElement('div');actions.className='dict-actions';
    var play=document.createElement('button');play.type='button';play.textContent='▶ Play';
    play.addEventListener('click',function(){playSignSequence([{sign:sign,label:pretty(sign)}],null,'en');});
    var add=document.createElement('button');add.type='button';add.textContent='+ Add';
    add.addEventListener('click',function(){$('engtext').value=($('engtext').value.trim()+' '+pretty(sign)).trim();updateCounts();add.textContent='✓ Added';setTimeout(function(){add.textContent='+ Add';},1200);});
    var fav=document.createElement('button');fav.type='button';var key='sign:'+sign;
    fav.textContent=favorites.has(key)?'★':'☆';fav.setAttribute('aria-label',(favorites.has(key)?'Remove favorite ':'Save favorite ')+pretty(sign));fav.setAttribute('aria-pressed',favorites.has(key));
    fav.addEventListener('click',function(){toggleFavorite(key);});
    actions.append(play,add,fav);card.append(h,small,actions);grid.appendChild(card);
  });
  $('dictMore').hidden=all.length<=dictState.shown;
  $('dictMore').textContent='Show more signs ('+(all.length-dictState.shown)+' remaining)';
}
function updateCounts(){$('engCount').textContent=$('engtext').value.length+' / 500';$('hiCount').textContent=$('transliterateTextarea').value.length+' / 500';}
function wire(){
  $('tab-en').addEventListener('click',function(){switchTab('en');});
  $('tab-hi').addEventListener('click',function(){switchTab('hi');});
  document.querySelector('.tabs').addEventListener('keydown',function(e){
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    var next=$('panel-en').hidden?'en':'hi';switchTab(next);$('tab-'+next).focus();
  });
  $('playeng').addEventListener('click',function(){playEnglish($('engtext').value,true);});
  $('playhindi').addEventListener('click',function(){playHindi($('transliterateTextarea').value,true);});
  $('btnClearEng').addEventListener('click',function(){$('engtext').value='';updateCounts();$('engtext').focus();});
  $('btnClearHindi').addEventListener('click',function(){$('transliterateTextarea').value='';updateCounts();$('transliterateTextarea').focus();});
  $('favEng').addEventListener('click',function(){if($('engtext').value.trim())toggleFavorite('en:'+$('engtext').value.trim());});
  $('favHindi').addEventListener('click',function(){if($('transliterateTextarea').value.trim())toggleFavorite('hi:'+$('transliterateTextarea').value.trim());});
  $('replay').addEventListener('click',function(){if(lastSequence.length)playSignSequence(lastSequence,null,'en');});
  $('stop').addEventListener('click',function(){stopPlayback('Stopped');});
  $('speed').addEventListener('change',applySpeed);
  $('clrDebugger').addEventListener('click',function(){setDebug('');});
  $('clearHistory').addEventListener('click',function(){historyItems=[];saveLocal();renderSaved();});
  $('engtext').addEventListener('input',updateCounts);$('transliterateTextarea').addEventListener('input',updateCounts);
  $('dictSearch').addEventListener('input',function(){dictState.query=this.value;dictState.shown=48;renderDictionary();});
  $('dictCategory').addEventListener('change',function(){dictState.category=this.value;dictState.shown=48;renderDictionary();});
  $('dictFilter').addEventListener('change',function(){dictState.filter=this.value;dictState.shown=48;renderDictionary();});
  $('dictMore').addEventListener('click',function(){dictState.shown+=96;renderDictionary();});
  var alpha=$('alphaBar');
  [''].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).forEach(function(letter){
    var b=document.createElement('button');b.type='button';b.textContent=letter||'All';b.setAttribute('aria-pressed',letter==='');
    b.addEventListener('click',function(){dictState.letter=letter;dictState.shown=48;alpha.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});renderDictionary();});
    alpha.appendChild(b);
  });
  Object.keys(CATEGORIES).forEach(function(name){var o=document.createElement('option');o.value=name;o.textContent=name;$('dictCategory').appendChild(o);});
  var q=new URLSearchParams(location.search).get('gloss');
  if(q)$('engtext').value=q.slice(0,500);
  updateCounts();renderSaved();
}
wire();
Promise.all([
  fetch('data/signs.json').then(function(r){if(!r.ok)throw new Error('signs');return r.json();}),
  fetch('data/hindi_gloss.json').then(function(r){if(!r.ok)throw new Error('hindi');return r.json();})
]).then(function(res){
  res[0].forEach(function(x){lookup[x.w]=x.s;});signKeys=res[0].map(function(x){return x.w;});hindiGloss=res[1];
  $('signCount').textContent=signKeys.length.toLocaleString();
  logLine('Loaded '+signKeys.length+' signs.');
  renderExamples();renderCategories();renderDictionary();
}).catch(function(){logLine('Could not load sign data.');setStatus('Sign data failed to load');});

var wait=setInterval(function(){
  if(window.TUavatarLoaded){
    clearInterval(wait);
    setTimeout(function(){
      document.querySelectorAll('.divCtrlPanel').forEach(function(e){e.style.display='none';});
      $('loading').style.display='none';applySpeed();
      if(lookup['hello'])playSignSequence([{sign:'hello',label:'Hello'}],null,'en');
    },1200);
  }
},500);
setTimeout(function(){if(!window.TUavatarLoaded)$('loading').textContent='Avatar is taking longer than usual. Check your connection and refresh.';},30000);
if(typeof module!=='undefined')module.exports={englishGloss:englishGloss,hindiPlay:hindiPlay,transliterate:transliterate,CATEGORIES:CATEGORIES,EXAMPLES:EXAMPLES,_set:function(l,g){lookup=l;hindiGloss=g;signKeys=Object.keys(l);}};

/* ---------- Speech to sign (free Web Speech API, no key) ---------- */
var recognition=null,listeningLang=null;
function speechStatus(t){var el=$('speechStatus');if(el)el.textContent=t;}
function stopListening(){if(recognition){try{recognition.stop();}catch(e){}}recognition=null;listeningLang=null;
  ['micEng','micHindi'].forEach(function(id){var b=$(id);if(b){b.classList.remove('listening');b.setAttribute('aria-pressed','false');}});
  if($('micEng'))$('micEng').innerHTML='<span aria-hidden="true">🎤</span><strong>Speak English</strong><small>“Hello student, learn sign language”</small>';
  if($('micHindi'))$('micHindi').innerHTML='<span aria-hidden="true">🎤</span><strong>हिंदी बोलें</strong><small>“नमस्ते, छात्र स्कूल में किताब पढ़ता है”</small>';}
function startListening(lang){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){speechStatus('Speech is not supported in this browser. Please use Chrome or Edge, or type your sentence.');return;}
  if(listeningLang===lang){stopListening();speechStatus('Stopped listening.');return;}
  stopListening();switchTab(lang);
  recognition=new SR();recognition.lang=lang==='hi'?'hi-IN':'en-IN';recognition.interimResults=true;recognition.continuous=false;listeningLang=lang;
  var btn=$(lang==='hi'?'micHindi':'micEng'),box=$(lang==='hi'?'transliterateTextarea':'engtext');
  var tr0=$('speechTranscript');if(tr0)tr0.textContent='';
  btn.classList.add('listening');btn.setAttribute('aria-pressed','true');btn.innerHTML='<span aria-hidden="true">⏹</span><strong>Listening… tap to stop</strong><small>Speak one sentence</small>';
  speechStatus(lang==='hi'?'सुन रहे हैं… हिंदी में बोलें।':'Listening… speak now.');
  recognition.onresult=function(e){var final='',interim='';
    for(var i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript;}
    box.value=(final||interim).slice(0,500);updateCounts();
    var tr=$('speechTranscript');if(tr)tr.textContent='“'+(final||interim)+'”';
    if(final){speechStatus('Heard: '+final+' — playing signs.');stopListening();
      if(lang==='hi')playHindi(final,true);else playEnglish(final,true);}};
  recognition.onerror=function(e){stopListening();
    speechStatus(e.error==='not-allowed'?'Microphone permission was blocked. Allow microphone in browser settings, or type instead.':'Speech error: '+e.error+'. Please try again or type.');};
  recognition.onend=function(){if(listeningLang===lang)stopListening();};
  try{recognition.start();}catch(e){stopListening();speechStatus('Could not start microphone. Please try again or type.');}
}

/* ---------- School: lessons, quiz, flashcards, progress ---------- */
var LESSONS=[
 {id:'maths-numbers',pack:'Class 2 Maths',title:'Numbers 0–10',signs:['zero','one','two','three','four','five','six','seven','eight','nine','ten']},
 {id:'maths-count',pack:'Class 2 Maths',title:'Count, more, less',signs:['count','number','more','less','big','small']},
 {id:'maths-add',pack:'Class 2 Maths',title:'Add and equal',signs:['add','equal','more','less','number']},
 {id:'maths-shapes',pack:'Class 2 Maths',title:'Circle, big, small',signs:['circle','big','small','more','less']},
 {id:'hindi-words',pack:'Class 3 Hindi',title:'शब्द और वाक्य (word & sentence)',signs:['hindi','word','sentence','read','write','book']},
 {id:'hindi-school',pack:'Class 3 Hindi',title:'विद्यालय के शब्द (school words)',signs:['school','teacher','student','question','answer','learn']},
 {id:'hindi-story',pack:'Class 3 Hindi',title:'कहानी पढ़ना (reading a story)',signs:['story','book','read','understand','question','answer']},
 {id:'daily',pack:'Daily school words',title:'Greetings in class',signs:['hello','namaste','welcome','thankyou','please','sorry']}
];
var FLASH={maths:['zero','one','two','three','four','five','six','seven','eight','nine','ten','count','add','equal','more','less','circle','big','small'],
 hindi:['hindi','word','sentence','read','write','book','school','teacher','student','question','answer','learn','story','languages'],
 daily:['hello','namaste','welcome','thankyou','please','sorry','morning','today','tomorrow','yes','no']};
var progress=JSON.parse(localStorage.getItem('isl-progress')||'{"lessons":[],"quizCorrect":0,"quizTotal":0}');
function saveProgress(){localStorage.setItem('isl-progress',JSON.stringify(progress));
  $('progressSummary').textContent='Progress: '+progress.lessons.length+' lessons · '+progress.quizCorrect+'/'+progress.quizTotal+' quiz correct';}
function renderLessons(){
  var grid=$('lessonGrid');if(!grid)return;grid.textContent='';
  LESSONS.forEach(function(lesson){
    var signs=lesson.signs.filter(function(s){return lookup[s];});if(!signs.length)return;
    var card=document.createElement('article');card.className='example-card';
    var badge=document.createElement('span');badge.className='lang-badge';badge.textContent=lesson.pack;
    var h=document.createElement('h3');h.textContent=lesson.title;
    var p=document.createElement('p');p.className='hint';p.textContent=signs.map(pretty).join(' → ');
    var done=progress.lessons.indexOf(lesson.id)!==-1;
    var b=document.createElement('button');b.type='button';b.className='primary';b.textContent=done?'▶ Play again ✓ done':'▶ Play lesson';
    b.addEventListener('click',function(){playSignSequence(signs.map(function(s){return{sign:s,label:pretty(s)};}),lesson.title,'en');
      if(progress.lessons.indexOf(lesson.id)===-1)progress.lessons.push(lesson.id);saveProgress();renderLessons();
      });
    card.append(badge,h,p,b);grid.appendChild(card);
  });saveProgress();
}
var quizAnswer=null;
function startQuiz(){
  var pool=[].concat(CATEGORIES['School & learning'],CATEGORIES['Greetings & daily'],FLASH.maths).filter(function(s,i,a){return lookup[s]&&a.indexOf(s)===i;});
  quizAnswer=pool[Math.floor(Math.random()*pool.length)];
  var options=[quizAnswer];while(options.length<4){var x=pool[Math.floor(Math.random()*pool.length)];if(options.indexOf(x)===-1)options.push(x);}
  options.sort(function(){return Math.random()-.5;});
  var box=$('quizBox');box.textContent='';
  var p=document.createElement('p');p.textContent='Watch the avatar. Which word was signed?';box.appendChild(p);
  var replay=document.createElement('button');replay.type='button';replay.textContent='↻ Watch again';
  replay.addEventListener('click',function(){playSignSequence([{sign:quizAnswer,label:'?'}],null,'en');});box.appendChild(replay);
  var opts=document.createElement('div');opts.className='quiz-options';
  options.forEach(function(opt){var b=document.createElement('button');b.type='button';b.textContent=pretty(opt);
    b.addEventListener('click',function(){progress.quizTotal++;
      if(opt===quizAnswer){progress.quizCorrect++;p.textContent='✓ Correct: '+pretty(opt);}
      else p.textContent='Not quite. It was: '+pretty(quizAnswer);
      saveProgress();opts.querySelectorAll('button').forEach(function(x){x.disabled=true;});});
    opts.appendChild(b);});
  box.appendChild(opts);
  playSignSequence([{sign:quizAnswer,label:'?'}],null,'en');
}
function renderFlashcards(){
  var pack=$('flashPack').value,grid=$('flashGrid');grid.textContent='';
  FLASH[pack].filter(function(s){return lookup[s];}).forEach(function(sign){
    var card=document.createElement('button');card.type='button';card.className='flash-card';card.textContent=pretty(sign);
    var small=document.createElement('small');small.textContent='tap to watch sign';card.appendChild(small);
    card.addEventListener('click',function(){playSignSequence([{sign:sign,label:pretty(sign)}],null,'en');});
    grid.appendChild(card);});
}
function toggleClass(cls,btn){var on=document.body.classList.toggle(cls);btn.setAttribute('aria-pressed',on);return on;}
function wireSchool(){
  $('micEng').addEventListener('click',function(){startListening('en');});
  $('micHindi').addEventListener('click',function(){startListening('hi');});
  if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){
    speechStatus('Speech to sign needs Chrome or Edge (free, no account). In this browser, please type your sentence.');}
  $('teacherMode').addEventListener('click',function(){toggleClass('teacher',this);});
  $('fontToggle').addEventListener('click',function(){toggleClass('large-text',this);});
  $('contrastToggle').addEventListener('click',function(){toggleClass('high-contrast',this);});
  $('quizStart').addEventListener('click',startQuiz);
  $('flashShow').addEventListener('click',renderFlashcards);
  $('flashPack').addEventListener('change',renderFlashcards);
  $('flashPrint').addEventListener('click',function(){renderFlashcards();setTimeout(function(){window.print();},150);});
  $('collabForm').addEventListener('submit',function(e){e.preventDefault();
    var f=new FormData(this);
    var body='Name: '+f.get('name')+'\nSchool/organisation: '+f.get('org')+'\nRole: '+f.get('role')+'\n\n'+f.get('message');
    location.href='mailto:parteek.bhatia@gmail.com?subject='+encodeURIComponent('Text to ISL collaboration / school pilot')+'&body='+encodeURIComponent(body);});
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;$('installApp').hidden=false;});
  $('installApp').addEventListener('click',function(){if(deferred){deferred.prompt();deferred=null;this.hidden=true;}});
  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
  saveProgress();
}
wireSchool();
/* render school content once sign data arrives */
var schoolWait=setInterval(function(){if(signKeys.length){clearInterval(schoolWait);renderLessons();renderFlashcards();}},400);

/* ---------- Views: left content changes, avatar stays fixed right ---------- */
var VIEWS=['speak','type','examples','lessons','dictionary','teacher','about'];
var VIEW_ALIAS={school:'lessons',project:'about',collaborate:'about',categories:'examples',home:'speak'};
function showView(name,updateHash){
  if(VIEW_ALIAS[name])name=VIEW_ALIAS[name];
  if(VIEWS.indexOf(name)===-1)name='speak';
  VIEWS.forEach(function(v){
    $('view-'+v).hidden=v!==name;
    var t=$('vtab-'+v);t.setAttribute('aria-selected',v===name);t.tabIndex=v===name?0:-1;
  });
  if(updateHash!==false){try{history.replaceState(null,'','#'+name);}catch(e){}}
}
document.querySelectorAll('.view-tab').forEach(function(tab){
  tab.addEventListener('click',function(){showView(tab.getAttribute('data-view'));});
});
document.querySelector('.view-tabs').addEventListener('keydown',function(e){
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  var current=VIEWS.filter(function(v){return !$('view-'+v).hidden;})[0]||'speak';
  var i=VIEWS.indexOf(current),next=VIEWS[(i+(e.key==='ArrowRight'?1:-1)+VIEWS.length)%VIEWS.length];
  showView(next);$('vtab-'+next).focus();
});
document.querySelectorAll('[data-goto]').forEach(function(el){
  el.addEventListener('click',function(e){e.preventDefault();showView(el.getAttribute('data-goto'));});
});
showView((location.hash||'').replace('#','')||'speak',false);
