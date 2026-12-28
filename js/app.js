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
function playSignSequence(items){
  if(!items||!items.length)return;
  var q=items.slice();var busySince=0;
  var timer=setInterval(function(){
    if(!q.length&&!avatarbusy){clearInterval(timer);return;}
    if(avatarbusy&&busySince&&Date.now()-busySince>12000){
      /* Watchdog: never let one bad sign freeze the queue forever. */
      logLine('Sign timed out, moving on.');avatarbusy=false;busySince=0;
    }
    if(!q.length)return;
    if(!avatarbusy){
      avatarbusy=true;busySince=Date.now();var item=q.shift();logLine('Playing sign: '+item.label);
      /* Chrome removed XSLTProcessor, which CWASA needs for raw hns_sign
         HamNoSys. Signs are pre-converted to hamgestural_sign; the few
         unconvertible ones fingerspell instead of hanging playback. */
      if(!lookup[item.sign]||(lookup[item.sign].indexOf('<hns_sign')!==-1&&typeof XSLTProcessor==='undefined')){
        logLine('SiGML not available for: '+item.sign);avatarbusy=false;
        for(var i=item.sign.length-1;i>=0;i--)
          q.unshift({sign:item.sign[i].toUpperCase(),label:item.label+' · '+item.sign[i].toUpperCase()});
      }else{
        document.getElementById('currentWord').textContent=item.label;
        var ta=document.querySelector('.txtaSiGMLText');if(ta)ta.value=lookup[item.sign];var bp=document.querySelector('.bttnPlaySiGMLText');if(bp)bp.click();
      }
    }else{
      var se=document.querySelector('.statusExtra');var err=se?se.value||'':'';
      if(err.indexOf('invalid')!==-1){logLine('Error: '+err);avatarbusy=false;}
    }
  },500);
}

/* ---------- Wiring ---------- */
function activateTab(head,body){
  ['menu1-h','menu2-h','menu3-h'].forEach(function(id){document.getElementById(id).style.background=id===head?'#d5d5d5':'white';});
  ['menu1','menu2','menu3'].forEach(function(id){document.getElementById(id).style.display=id===body?'block':'none';});
}
document.getElementById('menu1-h').addEventListener('click',function(e){e.preventDefault();activateTab('menu1-h','menu1');});
document.getElementById('menu2-h').addEventListener('click',function(e){e.preventDefault();activateTab('menu2-h','menu2');});
document.getElementById('menu3-h').addEventListener('click',function(e){e.preventDefault();activateTab('menu3-h','menu3');});
document.getElementById('btnClearEng').addEventListener('click',function(){document.getElementById('engtext').value='';});
document.getElementById('btnClearHindi').addEventListener('click',function(){document.getElementById('transliterateTextarea').value='';});
document.getElementById('clrDebugger').addEventListener('click',function(){setDebug('');});
document.getElementById('playeng').addEventListener('click',function(){
  var input=document.getElementById('engtext').value.trim().slice(0,500);if(!input)return;
  var g=englishGloss(input);setDebug('Gloss: '+g.join(' '));
  playSignSequence(g.map(function(w){return{sign:w,label:w};}));
});
document.getElementById('playhindi').addEventListener('click',function(){
  var input=document.getElementById('transliterateTextarea').value.trim().slice(0,500);if(!input)return;
  var r=hindiPlay(input);setDebug('Gloss: '+r.gloss.join(' '));playSignSequence(r.play);
});
['Hello','Ram is a boy.','How are you ?'].forEach(function(line){
  var tr=document.createElement('tr'),td=document.createElement('td'),td2=document.createElement('td');
  td.textContent=line;var b=document.createElement('button');
  b.type='button';b.className='btn btn-default btn-sm';b.textContent='Play';
  b.addEventListener('click',function(){document.getElementById('engtext').value=line;document.getElementById('playeng').click();});
  td2.appendChild(b);tr.appendChild(td);tr.appendChild(td2);
  document.getElementById('examples').appendChild(tr);
});
/* Safe deep-link: ?gloss=hello+student fills the box (value assignment, no HTML). */
var q=new URLSearchParams(location.search).get('gloss');
if(q)document.getElementById('engtext').value=q.slice(0,500);

Promise.all([
  fetch('data/signs.json').then(function(r){return r.json();}),
  fetch('data/hindi_gloss.json').then(function(r){return r.json();})
]).then(function(res){
  res[0].forEach(function(x){lookup[x.w]=x.s;});hindiGloss=res[1];
  logLine('Loaded '+res[0].length+' signs.');
}).catch(function(){logLine('Could not load sign data.');});

var wait=setInterval(function(){
  if(window.TUavatarLoaded){
    clearInterval(wait);
    setTimeout(function(){
      document.getElementById('loading').style.display='none';
      document.querySelectorAll('.divCtrlPanel').forEach(function(e){e.style.display='none';});
      document.getElementById('avatar_wrapper').style.display='block';
      document.getElementById('currentWord').textContent='Hello';
      var ta=document.querySelector('.txtaSiGMLText'),bp=document.querySelector('.bttnPlaySiGMLText');if(ta&&bp){ta.value=lookup['hello']||'<sigml><hamgestural_sign gloss="hello"><sign_nonmanual><mouthing_tier><mouth_picture picture="hVlU"/></mouthing_tier></sign_nonmanual><sign_manual><handconfig handshape="flat" thumbpos="out" second_handshape="finger2345"/><handconfig extfidir="u"/><handconfig palmor="d"/><location_bodyarm location="shouldertop" side="right_at" contact="armextended"/><rpt_motion repetition="fromstart"><wristmotion motion="swinging"/></rpt_motion></sign_manual></hamgestural_sign></sigml>';bp.click();}
      setTimeout(function(){document.getElementById('hellomsg').style.display='none';
        document.getElementById('leftSide').style.display='block';},10000);
    },6000);
  }
},2000);
if(typeof module!=='undefined')module.exports={englishGloss:englishGloss,hindiPlay:hindiPlay,transliterate:transliterate,_set:function(l,g){lookup=l;hindiGloss=g;}};
