import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import gitaData from './data/gita.json';
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Bookmark, BookmarkCheck, Bot,
  Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Flower2, Heart,
  Headphones, Home, Languages, Leaf, ListFilter, Moon, Pause, Play, Plus,
  RotateCcw, Search, Send, Settings2, Share2, Sparkles, Sun, Timer, Volume2,
  Wind, X, BookHeart, NotebookPen, Flame
} from 'lucide-react';

const VERSES = gitaData.verses.map(v => ({
  id: v.id,
  chapter: v.chapter,
  verse: v.verse,
  title: `Chapter ${v.chapter} · Verse ${v.verse}`,
  sanskrit: v.sanskrit,
  transliteration: v.transliteration,
  english: v.english || v.english_alt || 'English translation unavailable.',
  hindi: v.hindi || '',
  lesson: '',
  topic: 'all'
}));

const PRACTICES = [
  { id:'breath', title:'A moment to breathe', detail:'A gentle breathing reset', duration:'3 min', icon:Wind, type:'breath' },
  { id:'stillness', title:'Quiet stillness', detail:'Sit with a calm, steady mind', duration:'5 min', icon:Flower2, type:'timer' },
  { id:'gratitude', title:'Gratitude pause', detail:'Notice what is already here', duration:'2 min', icon:Heart, type:'journal' }
];
const NAV = [
  { id:'home', label:'Home', icon:Home },
  { id:'wisdom', label:'Wisdom', icon:BookOpen },
  { id:'chat', label:'Gita AI', icon:Bot },
  { id:'practice', label:'Practice', icon:Flower2 },
  { id:'saved', label:'Saved', icon:Bookmark },
  { id:'profile', label:'You', icon:Heart }
];
const readStore = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };

function Brand({ compact=false }) {
  return <div className={`brand-lockup ${compact ? 'compact' : ''}`}><div className="brand-emblem"><span className="brand-om-glyph" aria-hidden="true">ॐ</span></div><div><div className="brand-name">tattva<span>.</span></div>{!compact && <div className="brand-caption">WISDOM · DEVOTION · INNER PEACE</div>}</div></div>;
}

function getVerseScene(verse) {
  const text = `${verse.english} ${verse.transliteration}`.toLowerCase();
  if (/battle|warrior|army|weapon|bow|arrow|fight|war|kuru|arjuna|krishna|chariot|drona|bhishma|duryodhana/.test(text)) return 'kurukshetra';
  if (/meditat|mind|still|silence|yoga|concentrat|breath|peace|calm|self-control/.test(text)) return 'stillness';
  if (/devot|worship|love|lord|divine|surrender|faith|prayer|supreme/.test(text)) return 'devotion';
  if (/knowledge|wisdom|learn|teach|understand|truth|soul|eternal|light/.test(text)) return 'wisdom';
  if (/action|duty|work|act|perform|effort|path|world|responsib|desireless/.test(text)) return 'action';
  if (/universe|cosmic|form|creation|infinite|all beings|everywhere|nature/.test(text)) return 'cosmic';
  return ['wisdom','action','devotion','stillness','cosmic'][((verse.chapter * 37 + verse.verse * 13) % 5)];
}

function VerseArtwork({ verse }) {
  const scene = getVerseScene(verse);
  const seed = verse.chapter * 17 + verse.verse * 7;
  const shift = seed % 18;
  return <div className={`verse-artwork scene-${scene}`} role="img" aria-label={`Illustration inspired by Bhagavad Gita ${verse.chapter} verse ${verse.verse}`}>
    <svg viewBox="0 0 240 190" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${verse.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4dfb2"/><stop offset="1" stopColor="#c88d58"/></linearGradient>
        <linearGradient id={`ground-${verse.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c7958"/><stop offset="1" stopColor="#43566a"/></linearGradient>
        <radialGradient id={`halo-${verse.id}`}><stop offset="0" stopColor="#fff1c9" stopOpacity=".95"/><stop offset="1" stopColor="#e7bd73" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="240" height="190" rx="12" fill={`url(#sky-${verse.id})`}/>
      <circle cx={172-shift/3} cy={47+shift/5} r="29" fill={`url(#halo-${verse.id})`}/>
      <circle cx={172-shift/3} cy={47+shift/5} r="11" fill="#fff0c9" opacity=".9"/>
      <path d="M0 116 Q42 78 83 112 T165 103 T240 109 V190 H0Z" fill="#63766d" opacity=".58"/>
      <path d="M0 139 Q50 105 102 139 T194 128 T240 133 V190 H0Z" fill="#344d59" opacity=".7"/>
      <path d="M0 158 Q62 139 120 157 T240 151 V190 H0Z" fill={`url(#ground-${verse.id})`} opacity=".8"/>
      {scene === 'kurukshetra' && <g stroke="#24394a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M37 133 L52 103 L69 133 M45 116 L62 116 M52 103 L52 91"/>
        <path d="M87 128 L104 98 L121 128 M95 111 L113 111 M104 98 L104 86"/>
        <path d="M133 135 L133 111 L184 111 L196 135 Z" fill="#b98a4c" stroke="#5e4b3c"/>
        <circle cx="145" cy="141" r="12" fill="none" stroke="#e8c47d" strokeWidth="4"/><circle cx="184" cy="141" r="12" fill="none" stroke="#e8c47d" strokeWidth="4"/>
        <path d="M146 109 Q153 91 164 104 L172 111 M161 101 L174 88 M171 88 L181 91" fill="none"/>
        <path d="M133 111 Q112 96 93 108 M93 108 L84 96" fill="none"/>
        <path d="M24 151 L24 119 M19 125 L24 116 L29 125" fill="none" opacity=".6"/>
      </g>}
      {scene === 'stillness' && <g stroke="#24394a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M43 144 Q58 117 76 101 Q88 86 102 101 M76 101 Q63 80 49 73 M76 101 Q98 76 111 69" fill="none" stroke="#425e50" strokeWidth="7"/>
        <path d="M76 102 L76 151 M76 117 L58 132 M76 118 L94 131" stroke="#425e50" strokeWidth="5"/>
        <circle cx="145" cy="111" r="9" fill="#24394a" stroke="none"/><path d="M145 121 Q129 133 139 143 L158 143 Q166 132 153 121Z" fill="#24394a"/>
        <path d="M138 141 Q120 151 132 157 L160 157 Q171 151 153 141" fill="#24394a"/>
        <path d="M118 160 Q145 151 174 160" fill="none" stroke="#e8c47d"/>
      </g>}
      {scene === 'devotion' && <g stroke="#5b4550" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M89 145 V101 L120 75 L151 101 V145Z" fill="#c18c59"/>
        <path d="M108 145 V113 Q120 97 132 113 V145" fill="#344d59"/>
        <path d="M78 102 L120 65 L162 102 M99 89 V78 H141 V89" fill="none" stroke="#f7e7c6" strokeWidth="4"/>
        <path d="M39 157 Q60 136 80 157 Q60 177 39 157 M39 157 Q60 147 80 157" fill="#d58f91" stroke="#fff0d0"/>
        <path d="M60 157 V173" stroke="#fff0d0"/>
      </g>}
      {scene === 'wisdom' && <g stroke="#344b55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 150 V94 M58 111 Q35 98 40 79 Q62 81 58 111 M58 102 Q79 78 94 85 Q88 108 58 118" fill="#5d745c" stroke="#425b4a"/>
        <path d="M128 148 L151 132 L174 148 V163 L151 151 L128 163Z" fill="#f2dba8" stroke="#71573e"/>
        <path d="M151 132 V151 M128 148 L151 139 L174 148" fill="none" stroke="#a87945"/>
        <path d="M194 130 V99 M187 106 Q194 89 201 106Z" fill="#e7bd73" stroke="#7b5a3e"/>
        <path d="M190 130 H198" stroke="#7b5a3e"/>
      </g>}
      {scene === 'action' && <g stroke="#344b55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 165 Q85 143 124 153 T240 140" fill="none" stroke="#e9c681" strokeWidth="5"/>
        <path d="M116 148 L126 117 L141 105 L153 119 L150 149 M126 118 L109 132 M140 106 L139 91" fill="none"/>
        <circle cx="139" cy="84" r="9" fill="#344b55" stroke="none"/>
        <path d="M149 121 L166 135 M126 148 L113 163 M150 148 L161 163" fill="none"/>
        <path d="M183 145 L183 108 M177 115 L183 106 L189 115" fill="none" stroke="#e8c47d"/>
      </g>}
      {scene === 'cosmic' && <g fill="none" stroke="#f7e6bd" strokeWidth="1.5">
        <circle cx="120" cy="105" r="55" opacity=".8"/><circle cx="120" cy="105" r="39" opacity=".7"/><circle cx="120" cy="105" r="22" opacity=".9"/>
        <ellipse cx="120" cy="105" rx="75" ry="27" transform="rotate(-28 120 105)"/>
        <ellipse cx="120" cy="105" rx="75" ry="27" transform="rotate(55 120 105)"/>
        <path d="M120 30 L120 180 M45 105 H195 M67 52 L173 158 M173 52 L67 158" opacity=".5"/>
        <circle cx="120" cy="105" r="7" fill="#fff0c9" stroke="none"/>
      </g>}
      <g fill="#fff0ce" opacity=".7"><circle cx="27" cy="35" r="1.8"/><circle cx="68" cy="26" r="1.2"/><circle cx="213" cy="77" r="1.5"/><circle cx="198" cy="22" r="1.2"/></g>
      <path d="M12 178 Q120 166 228 178" fill="none" stroke="#f4dfb2" strokeOpacity=".45"/>
    </svg>
    <span className="art-caption">{scene === 'kurukshetra' ? 'THE FIELD OF DHARMA' : scene === 'stillness' ? 'THE QUIET WITHIN' : scene === 'devotion' ? 'A HEART TURNED TO THE DIVINE' : scene === 'action' ? 'THE PATH OF RIGHT ACTION' : scene === 'cosmic' ? 'THE INFINITE WHOLE' : 'LIGHT OF UNDERSTANDING'}</span>
  </div>;
}

function VerseCard({ verse, saved, onSave, language='en', featured=false, onOpen, onExplain, onShare, dailyExplanation='', dailyLoading=false }) {
  const [expanded,setExpanded] = useState(false);
  return <article id={`verse-${verse.id}`} className={`verse-card ${featured ? 'featured' : ''}`}>
    <div className="verse-topline"><span className="eyebrow">{featured ? 'TODAY’S WISDOM' : `BHAGAVAD GITA · ${verse.chapter}.${verse.verse}`}</span><button className="icon-button" onClick={()=>onSave(verse.id)} aria-label={saved ? 'Remove bookmark' : 'Save verse'}>{saved ? <BookmarkCheck size={17}/> : <Bookmark size={17}/>}</button></div>
    <div className="verse-card-content">
      <div className="verse-card-copy">
        <div className="verse-sanskrit" lang="sa">{verse.sanskrit}</div>
        <div className="verse-transliteration">{verse.transliteration}</div>
        <p className="verse-translation">{language === 'hi' && verse.hindi ? verse.hindi : verse.english}</p>
        {featured && <div className="daily-ai-meaning"><div className="daily-meaning-heading"><Sparkles size={14}/><span>THE MEANING · TODAY</span></div>{dailyLoading ? <p>Reflecting on today’s verse…</p> : <p>{dailyExplanation || 'A thoughtful reflection will appear here shortly.'}</p>}</div>}
        {expanded && verse.lesson && <div className="verse-lesson"><span className="eyebrow">A THOUGHT TO CARRY</span><p>{verse.lesson}</p></div>}
      </div>
      <VerseArtwork verse={verse}/>
    </div>
    <div className="verse-bottom"><span>Bhagavad Gita · {verse.chapter}.{verse.verse}</span><div className="verse-actions"><button className="verse-share-button" onClick={()=>onShare?.(verse)} aria-label="Create shareable shloka card" title="Create shareable shloka card"><Share2 size={13}/> Share card</button><button className="verse-explain-button" onClick={()=>onExplain?.(verse)}><Sparkles size={13}/> AI explain</button><button className="text-action" onClick={()=>{setExpanded(v=>!v);onOpen?.(verse);}}>{expanded ? 'Show less' : 'Reflect on this'} <ArrowRight size={14}/></button></div></div>
  </article>;
}

const SOUND_OPTIONS = [
  { id:'flute', title:'Krishna flute', detail:'A gentle, meditative flute-like melody', icon:'♪' },
  { id:'bells', title:'Temple bells', detail:'Soft, resonant bell tones', icon:'♢' },
  { id:'rain', title:'Gentle rain', detail:'A steady rainfall ambience', icon:'☂' },
  { id:'river', title:'Flowing river', detail:'A soft stream of flowing water', icon:'≈' },
  { id:'om', title:'Meditation drone', detail:'A quiet sustained ambient tone', icon:'ॐ' }
];

function startSoundscape(kind) {
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass) throw new Error('Audio playback is not supported in this browser.');
  const context=new AudioContextClass(), master=context.createGain(), nodes=[], intervals=[];
  master.gain.value=0.0001;master.connect(context.destination);master.gain.setTargetAtTime(0.2,context.currentTime,0.8);
  const addOsc=(frequency,type='sine',volume=0.06)=>{const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=type;oscillator.frequency.value=frequency;gain.gain.value=volume;oscillator.connect(gain);gain.connect(master);oscillator.start();nodes.push(oscillator,gain);return {oscillator,gain};};
  if(kind==='flute'){
    const lead=addOsc(392,'sine',0.05),melody=[392,440,523.25,440,392,329.63,349.23,392,440,523.25,587.33,523.25];let step=0;
    const play=()=>{lead.oscillator.frequency.setTargetAtTime(melody[step%melody.length],context.currentTime,0.2);step++;};play();intervals.push(setInterval(play,1150));
  }else if(kind==='bells'){
    const strike=()=>[523.25,659.25,783.99].forEach((frequency,index)=>{const tone=context.createOscillator(),gain=context.createGain();tone.type='sine';tone.frequency.value=frequency;gain.gain.setValueAtTime(0.0001,context.currentTime);gain.gain.exponentialRampToValueAtTime(0.045/(index+1),context.currentTime+0.03);gain.gain.exponentialRampToValueAtTime(0.0001,context.currentTime+3.1);tone.connect(gain);gain.connect(master);tone.start();tone.stop(context.currentTime+3.2);nodes.push(tone,gain);});strike();intervals.push(setInterval(strike,3600));
  }else if(kind==='om'){[110,164.81,220].forEach((frequency,index)=>addOsc(frequency,'sine',0.025/(index+1)));}
  else{
    const buffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(kind==='rain'?0.55:0.3);
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=kind==='rain'?1700:650;gain.gain.value=kind==='rain'?0.2:0.27;
    source.connect(filter);filter.connect(gain);gain.connect(master);source.start();nodes.push(source,filter,gain);
  }
  context.resume();
  return {stop:()=>{intervals.forEach(clearInterval);try{master.gain.setTargetAtTime(0.0001,context.currentTime,0.18);}catch{}window.setTimeout(()=>context.close().catch(()=>{}),900);}};
}

function App() {
  const [tab,setTab] = useState('home');
  const [introPhase,setIntroPhase] = useState('enter');
  const [language,setLanguage] = useState(()=>localStorage.getItem('tattva-language') || 'en');
  const [theme,setTheme] = useState(()=>localStorage.getItem('tattva-theme') || 'light');
  const [saved,setSaved] = useState(()=>readStore('tattva-saved',[]));
  const [journal,setJournal] = useState(()=>readStore('tattva-journal',[]));
  const [query,setQuery] = useState('');
  const [chapter,setChapter] = useState(0);
  const [currentPage,setCurrentPage] = useState(1);
  const [pendingVerseId,setPendingVerseId] = useState(null);
  const PAGE_SIZE = 20;
  const [activeVerse,setActiveVerse] = useState(VERSES[0]);
  const [practice,setPractice] = useState(null);
  const [seconds,setSeconds] = useState(180);
  const [running,setRunning] = useState(false);
  const [jaap,setJaap] = useState(0);
  const [target,setTarget] = useState(108);
  const [mantra,setMantra] = useState('Om Namah Shivaya');
  const [journalText,setJournalText] = useState('');
  const [toast,setToast] = useState('');
  const [reminder,setReminder] = useState(false);
  const [activeSound,setActiveSound] = useState('');
  const soundRef = useRef(null);
  const [displayName,setDisplayName] = useState(()=>localStorage.getItem('tattva-name') || '');
  const [chatMessages,setChatMessages] = useState([{role:'assistant',content:'Namaste. I’m here to help you explore the Bhagavad Gita. Ask me about its teachings, a life situation, or a specific verse. I’ll ground my answers in the verses and show you the references.'}]);
  const [chatInput,setChatInput] = useState('');
  const [chatLoading,setChatLoading] = useState(false);
  const [chatError,setChatError] = useState('');
  const dailyDate = new Date().toLocaleDateString('en-CA');
  const dailyVerse = useMemo(() => {
    const dayNumber = Math.floor(new Date(dailyDate + 'T12:00:00').getTime() / 86400000);
    return VERSES[((dayNumber % VERSES.length) + VERSES.length) % VERSES.length];
  }, [dailyDate]);
  const [dailyExplanation,setDailyExplanation] = useState('');
  const [dailyLoading,setDailyLoading] = useState(true);

  useEffect(()=>{ localStorage.setItem('tattva-saved',JSON.stringify(saved)); },[saved]);
  useEffect(()=>{ localStorage.setItem('tattva-journal',JSON.stringify(journal)); },[journal]);
  useEffect(()=>{ localStorage.setItem('tattva-language',language); },[language]);
  useEffect(()=>{ localStorage.setItem('tattva-theme',theme); document.documentElement.dataset.theme=theme; },[theme]);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const exitTimer = window.setTimeout(() => setIntroPhase('exit'), reduced ? 650 : 2450);
    const finishTimer = window.setTimeout(() => setIntroPhase('done'), reduced ? 900 : 3150);
    return () => { window.clearTimeout(exitTimer); window.clearTimeout(finishTimer); };
  }, []);
  useEffect(()=>{ localStorage.setItem('tattva-name',displayName); },[displayName]);
  useEffect(() => {
    let cancelled = false;
    const cacheKey = `tattva-daily-wisdom-${dailyDate}`;
    const cached = readStore(cacheKey, null);
    if (cached?.verseId === dailyVerse.id && cached?.explanation) {
      setDailyExplanation(cached.explanation);
      setDailyLoading(false);
      return undefined;
    }
    setDailyExplanation('');
    setDailyLoading(true);
    fetch('/api/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({mode:'daily',verseId:dailyVerse.id}) })
      .then(async response => { const data=await response.json(); if(!response.ok) throw new Error(data.error || 'Daily reflection unavailable'); if(!cancelled){setDailyExplanation(data.answer);localStorage.setItem(cacheKey,JSON.stringify({verseId:dailyVerse.id,explanation:data.answer}));} })
      .catch(() => { if(!cancelled) setDailyExplanation('Pause with this teaching for a moment. Read the verse slowly, consider its place in the Gita, and notice what it may invite you to practise today. The AI reflection could not be loaded just now.'); })
      .finally(() => { if(!cancelled) setDailyLoading(false); });
    return () => { cancelled=true; };
  }, [dailyDate,dailyVerse.id]);
  useEffect(()=>{ if(!running) return undefined; const id=setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0;}return s-1;}),1000); return ()=>clearInterval(id); },[running]);
  useEffect(()=>{ if(!toast) return undefined; const id=setTimeout(()=>setToast(''),2400); return ()=>clearTimeout(id); },[toast]);
  useEffect(()=>()=>{soundRef.current?.stop();},[]);

  useEffect(()=>{ if(!pendingVerseId) setCurrentPage(1); },[query,chapter,pendingVerseId]);
  useEffect(()=>{ if(!pendingVerseId || tab!=='wisdom') return; const id=requestAnimationFrame(()=>{ const target=document.getElementById(`verse-${pendingVerseId}`); target?.scrollIntoView({behavior:'smooth',block:'center'}); target?.classList.add('verse-highlight'); setTimeout(()=>target?.classList.remove('verse-highlight'),1800); setPendingVerseId(null); }); return ()=>cancelAnimationFrame(id); },[pendingVerseId,tab,currentPage,query,chapter]);

  const navigateToVerse = verse => { setQuery(''); setChapter(verse.chapter); setCurrentPage(Math.ceil(verse.verse/PAGE_SIZE)); setPendingVerseId(verse.id); setTab('wisdom'); };
  const toggleSave = id => setSaved(items=>items.includes(id) ? items.filter(x=>x!==id) : [...items,id]);
  const filteredVerses = useMemo(()=>VERSES.filter(v=>(chapter===0||v.chapter===chapter) && (query==='' || [v.title,v.english,v.hindi,v.sanskrit,v.transliteration,v.id].join(' ').toLowerCase().includes(query.toLowerCase()))),[query,chapter]);
  const pageCount = Math.max(1,Math.ceil(filteredVerses.length/PAGE_SIZE));
  const pageStart = filteredVerses.length ? (currentPage-1)*PAGE_SIZE+1 : 0;
  const pageEnd = Math.min(currentPage*PAGE_SIZE,filteredVerses.length);
  const pageVerses = filteredVerses.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  const savedVerses = VERSES.filter(v=>saved.includes(v.id));
  const openPractice = item => { setPractice(item); setSeconds(item.type==='breath'?180:item.type==='journal'?120:300); setRunning(false); };
  const saveJournal = () => { if(!journalText.trim()) return; setJournal(items=>[{id:Date.now(),text:journalText.trim(),date:new Date().toLocaleDateString()},...items]);setJournalText('');setToast('Reflection saved on this device'); };
  const formatTime = value => `${Math.floor(value/60).toString().padStart(2,'0')}:${(value%60).toString().padStart(2,'0')}`;
  const shareVerse = async verse => {
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
    const ctx=canvas.getContext('2d');if(!ctx){setToast('Could not create the shloka card');return;}
    const bg=ctx.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#142b49');bg.addColorStop(.58,'#1d4657');bg.addColorStop(1,'#10263f');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
    const glow=ctx.createRadialGradient(850,180,10,850,180,520);glow.addColorStop(0,'rgba(215,181,111,.25)');glow.addColorStop(1,'rgba(215,181,111,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,1080,800);
    ctx.strokeStyle='rgba(225,195,130,.42)';ctx.lineWidth=2;[420,455,490].forEach(r=>{ctx.beginPath();ctx.arc(540,675,r,0,Math.PI*2);ctx.stroke();});
    ctx.fillStyle='#e7c98e';ctx.font='42px serif';ctx.textAlign='center';ctx.fillText('ॐ',540,115);
    ctx.font='600 25px Arial';ctx.fillText('TATTVA  ·  WISDOM WITHIN',540,180);
    ctx.font='500 23px Arial';ctx.fillStyle='#e5c58a';ctx.fillText('BHAGAVAD GITA  ·  '+verse.chapter+'.'+verse.verse,540,265);
    ctx.fillStyle='#fff0d0';
    const wrap=(text,maxWidth,font,lineHeight,startY,maxLines)=>{ctx.font=font;const words=text.replace(/\n/g,' ').split(/\s+/);let line='',y=startY,lines=0;for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,540,y);line=word;y+=lineHeight;lines++;if(lines>=maxLines)return y;}else line=test;}if(line){ctx.fillText(line,540,y);y+=lineHeight;}return y;};
    let y=wrap(verse.sanskrit,850,'46px "Noto Serif Devanagari", serif',76,365,7)+30;
    y=wrap(verse.english,820,'30px Georgia, serif',48,y,7)+36;
    if(verse.transliteration){ctx.fillStyle='#d8c8a6';y=wrap(verse.transliteration,800,'italic 20px Georgia, serif',34,y,3)+45;}
    ctx.strokeStyle='#d9b66e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(390,Math.min(y,1160));ctx.lineTo(690,Math.min(y,1160));ctx.stroke();
    ctx.fillStyle='#e9d6ae';ctx.font='22px Arial';ctx.fillText('DISCOVER THE WISDOM WITHIN',540,1240);
    ctx.fillStyle='rgba(255,245,224,.68)';ctx.font='18px Arial';ctx.fillText('TATTVA  ·  A DAILY SPIRITUAL COMPANION',540,1290);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob){setToast('Could not export the shloka card');return;}
    const file=new File([blob],'tattva-bhagavad-gita-'+verse.chapter+'-'+verse.verse+'.png',{type:'image/png'});
    try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Bhagavad Gita · Tattva',text:'A moment of wisdom from TATTVA.'});}
      else{const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=file.name;link.click();URL.revokeObjectURL(url);setToast('Shloka card saved as an image');}
    }catch(error){if(error.name!=='AbortError')setToast('Unable to share this card on this device');}
  };
  const toggleSound = kind => {
    if(activeSound===kind){soundRef.current?.stop();soundRef.current=null;setActiveSound('');return;}
    soundRef.current?.stop();soundRef.current=null;
    try{soundRef.current=startSoundscape(kind);setActiveSound(kind);}catch(error){setToast(error.message||'Audio could not start');}
  };

  const renderHome = () => <div className="page-content">
    <section className="welcome-row"><div><div className="eyebrow">A LITTLE SPACE FOR YOURSELF</div><h1>{displayName ? `Welcome, ${displayName}.` : 'Good to see you.'}</h1><p>Take a breath. Return to what matters.</p></div></section>
    <section className="daily-hero">
      <div className="hero-art"><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-lotus"><Flower2 size={86} strokeWidth={0.8}/></div><span className="hero-om">ॐ</span></div>
      <div className="hero-copy"><span className="eyebrow gold">YOUR DAILY MOMENT</span><h2>Wisdom for the life you’re living.</h2><p>Ancient teachings, gently brought into the present.</p><button className="primary-button" onClick={()=>{setTab('wisdom');setActiveVerse(dailyVerse);}}>Explore today’s wisdom <ArrowRight size={15}/></button></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">PAUSE · READ · REFLECT</span><h2>Verse of the day</h2></div><button className="subtle-link" onClick={()=>setTab('wisdom')}>All wisdom <ArrowRight size={14}/></button></div>
      <VerseCard verse={dailyVerse} saved={saved.includes(dailyVerse.id)} onSave={toggleSave} language={language} featured dailyExplanation={dailyExplanation} dailyLoading={dailyLoading} onExplain={explainVerse} onShare={shareVerse}/>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">MAKE SPACE FOR PEACE</span><h2>A practice for today</h2></div><button className="subtle-link" onClick={()=>setTab('practice')}>See all <ArrowRight size={14}/></button></div>
      <div className="practice-grid">{PRACTICES.map(item=><button className="practice-tile" key={item.id} onClick={()=>item.type==='journal'?setTab('practice'):openPractice(item)}><span className="tile-icon"><item.icon size={20}/></span><span className="tile-title">{item.title}</span><span className="tile-detail">{item.detail}</span><span className="tile-time"><Clock3 size={12}/>{item.duration}</span></button>)}</div>
    </section>
    <section className="quote-strip"><Sparkles size={18}/><p>“You are not here to control every outcome. You are here to meet each moment with awareness.”</p></section>
  </div>;

  const renderWisdom = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">THE WISDOM LIBRARY</span><h1>Explore wisdom.</h1><p>Read a verse. Understand its meaning. Carry its lesson into your day.</p></div>
    <div className="library-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by verse, feeling or topic…"/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search"><X size={16}/></button>}</div>
    <div className="filter-row"><ListFilter size={15}/>{[0,...Array.from({length:18},(_,i)=>i+1)].map(n=><button key={n} className={chapter===n?'filter-chip active':'filter-chip'} onClick={()=>setChapter(n)}>{n===0?'All chapters':`Chapter ${n}`}</button>)}</div>
    <div className="library-note"><BookOpen size={18}/><div><b>Bhagavad Gita</b><span>Complete collection · 18 chapters · {VERSES.length} shlokas · Sanskrit, transliteration & English</span></div><ChevronDown size={16}/></div>
    <div className="verse-list">{pageVerses.map(v=><VerseCard key={v.id} verse={v} saved={saved.includes(v.id)} onSave={toggleSave} language={language} onExplain={explainVerse} onShare={shareVerse}/>)}</div>
    {filteredVerses.length>0&&<div className="pagination"><span>Showing {pageStart}–{pageEnd} of {filteredVerses.length} verses</span><div className="pagination-controls"><button className="page-button" onClick={()=>setCurrentPage(p=>Math.max(1,p-1))} disabled={currentPage===1}>Previous</button><span className="page-indicator">Page {currentPage} of {pageCount}</span><button className="page-button" onClick={()=>setCurrentPage(p=>Math.min(pageCount,p+1))} disabled={currentPage===pageCount}>Next</button></div></div>}
    {filteredVerses.length===0&&<div className="empty-state"><Search size={28}/><h3>No verses found</h3><p>Try another word or choose a different topic.</p></div>}
    <p className="content-disclaimer">Complete verse collection sourced from a public-domain English translation (Shri Purohit Swami, with Swami Sivananda fallback). Some editions number Chapter 13 differently, so verse counts may vary by edition. Translation wording and interpretation vary by tradition.</p>
  </div>;

  const sendChat = async (event, suggestedQuestion) => { event?.preventDefault(); const question=(suggestedQuestion ?? chatInput).trim(); if(!question || chatLoading) return; const history=chatMessages.slice(-8).map(({role,content})=>({role,content})); setChatMessages(items=>[...items,{role:'user',content:question}]); setChatInput(''); setChatError(''); setChatLoading(true); try { const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history})}); const data=await response.json(); if(!response.ok) throw new Error(data.error || 'The chat service could not answer right now.'); setChatMessages(items=>[...items,{role:'assistant',content:data.answer,sources:data.sources || []}]); } catch(error) { setChatError(error.message || 'Something went wrong. Please try again.'); } finally { setChatLoading(false); } };

  const explainVerse = verse => { setTab('chat'); sendChat(null, `Please explain Bhagavad Gita ${verse.chapter}.${verse.verse} in simple language. Explain its meaning, context, and how I can apply it in daily life. Ground your explanation in this specific verse.`); };

  const renderChat = () => <div className="page-content chat-page">
    <div className="page-intro"><span className="eyebrow">A CONVERSATION WITH THE GITA</span><h1>Ask the wisdom within.</h1><p>Explore life’s questions through the teachings of the Bhagavad Gita.</p></div>
    <div className="chat-trust-note"><BookOpen size={17}/><span>Answers are grounded in retrieved Bhagavad Gita verses. References are shown with each response.</span></div>
    <section className="chat-panel" aria-label="Bhagavad Gita assistant">
      <div className="chat-messages" aria-live="polite">{chatMessages.map((message,index)=><article className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><div className="chat-avatar">{message.role==='assistant'?<Flower2 size={17}/>:<span>You</span>}</div><div className="chat-message-body"><span className="chat-speaker">{message.role==='assistant'?'TATTVA · GITA GUIDE':'YOU'}</span><div className="chat-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></div>{message.sources?.length>0&&<div className="chat-sources"><span>RELEVANT VERSES</span>{message.sources.map(source=><button type="button" className="chat-source-chip" key={source.id} onClick={()=>navigateToVerse(source)} title="Open this verse in the Wisdom Library">BG {source.chapter}.{source.verse} <ArrowUpRight size={11}/></button>)}</div>}</div></article>)}{chatLoading&&<article className="chat-message assistant"><div className="chat-avatar"><Flower2 size={17}/></div><div className="chat-message-body"><span className="chat-speaker">TATTVA · GITA GUIDE</span><p className="chat-thinking">Finding relevant verses and reflecting on them…</p></div></article>}</div>
      {chatMessages.length===1&&<div className="chat-suggestions"><span className="eyebrow">YOU COULD ASK</span><div><button onClick={e=>sendChat(e,'How can I stay calm when life feels uncertain?')}>How can I stay calm when life feels uncertain?</button><button onClick={e=>sendChat(e,'What does the Gita teach about doing my duty without attachment?')}>How do I work without attachment?</button><button onClick={e=>sendChat(e,'How should I deal with anger according to the Gita?')}>What does the Gita say about anger?</button></div></div>}
      <form className="chat-composer" onSubmit={sendChat}><textarea value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Ask a question about life or the Gita…" rows={2} maxLength={1000} disabled={chatLoading}/><div className="chat-composer-footer"><span>Answers may reflect translation and interpretation differences.</span><button className="primary-button" type="submit" disabled={!chatInput.trim()||chatLoading}>{chatLoading?'Thinking…':'Ask Tattva'} <ArrowRight size={15}/></button></div></form>
    </section>
    {chatError&&<p className="chat-error" role="alert">{chatError}</p>}
    <p className="content-disclaimer">Tattva is a study companion, not a substitute for personal spiritual guidance. It may make mistakes; check the cited verses and their surrounding context.</p>
  </div>;

  const renderPractice = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">SMALL, MEANINGFUL RITUALS</span><h1>Return to yourself.</h1><p>Choose a gentle practice. There is no perfect way to begin.</p></div>
    <div className="practice-list">{PRACTICES.map(item=><button className="practice-row" key={item.id} onClick={()=>item.type==='journal'?document.getElementById('journal-box')?.scrollIntoView({behavior:'smooth',block:'center'}):openPractice(item)}><span className="practice-row-icon"><item.icon size={21}/></span><span className="practice-row-copy"><b>{item.title}</b><small>{item.detail}</small></span><span className="practice-duration">{item.duration}</span><ChevronRight size={17}/></button>)}</div>
    <section className="section-block jaap-section"><div className="section-heading"><div><span className="eyebrow">A MOMENT OF DEVOTION</span><h2>Mantra practice</h2></div><span className="soft-pill">Your own pace</span></div>
      <div className="jaap-card"><label className="field-label" htmlFor="mantra-select">CHOOSE A MANTRA</label><select id="mantra-select" value={mantra} onChange={e=>{setMantra(e.target.value);setJaap(0);}}><option>Om Namah Shivaya</option><option>Hare Krishna</option><option>Sita Ram</option><option>Om Namo Bhagavate Vasudevaya</option><option>Om Gan Ganapataye Namah</option></select>
        <div className="jaap-count"><button className="round-outline" onClick={()=>setJaap(n=>Math.max(0,n-1))} aria-label="Decrease count"><ArrowDownRight size={18}/></button><div><strong>{jaap}</strong><span>REPETITIONS</span></div><button className="round-filled" onClick={()=>setJaap(n=>n+1)} aria-label="Add one repetition"><Plus size={22}/></button></div>
        <div className="jaap-footer"><span>Gentle progress, one name at a time.</span><button onClick={()=>setJaap(0)}><RotateCcw size={13}/> Reset</button></div>
      </div>
    </section>
    <section className="section-block sound-library"><div className="section-heading"><div><span className="eyebrow">LISTEN · PAUSE · BE PRESENT</span><h2>Spiritual sound library</h2></div><Headphones size={20}/></div><p className="sound-intro">Choose a gentle soundscape to accompany prayer, reading or stillness. Audio plays only while this page is open.</p><div className="sound-grid">{SOUND_OPTIONS.map(item=><button type="button" key={item.id} className={activeSound===item.id?'sound-tile playing':'sound-tile'} onClick={()=>toggleSound(item.id)}><span className="sound-symbol">{item.icon}</span><span className="sound-copy"><b>{item.title}</b><small>{item.detail}</small></span><span className="sound-control">{activeSound===item.id?<><span className="sound-bars"><i/><i/><i/></span><Pause size={16}/></>:<Play size={16}/>}</span></button>)}</div>{activeSound&&<div className="sound-now-playing"><span className="sound-live-dot"/><span>NOW PLAYING · {SOUND_OPTIONS.find(item=>item.id===activeSound)?.title}</span><button onClick={()=>toggleSound(activeSound)}>Stop sound</button></div>}</section>
    <section className="section-block journal-section" id="journal-box"><div className="section-heading"><div><span className="eyebrow">WRITE WITHOUT JUDGEMENT</span><h2>Daily reflection</h2></div><NotebookPen size={20}/></div>
      <div className="journal-card"><label className="field-label" htmlFor="journal-entry">WHAT IS ON YOUR MIND TODAY?</label><textarea id="journal-entry" value={journalText} onChange={e=>setJournalText(e.target.value)} placeholder="Today, I am grateful for… or, something I want to let go of…"/><div className="journal-actions"><span>Saved privately on this device</span><button className="primary-button small" onClick={saveJournal} disabled={!journalText.trim()}>Save reflection <Send size={14}/></button></div></div>
    </section>
  </div>;

  const renderSaved = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h1>Keep what resonates.</h1><p>Your saved verses and reflections, together in one quiet place.</p></div>
    <div className="saved-subhead"><Bookmark size={17}/><h2>Saved verses</h2><span>{savedVerses.length}</span></div>
    {savedVerses.length ? <div className="verse-list">{savedVerses.map(v=><VerseCard key={v.id} verse={v} saved onSave={toggleSave} language={language} onExplain={explainVerse} onShare={shareVerse}/>)}</div> : <div className="empty-state"><Bookmark size={28}/><h3>No saved verses yet</h3><p>When a teaching speaks to you, bookmark it and find it here.</p><button className="text-action" onClick={()=>setTab('wisdom')}>Explore wisdom <ArrowRight size={14}/></button></div>}
    <div className="saved-subhead journal-heading"><NotebookPen size={17}/><h2>Your reflections</h2><span>{journal.length}</span></div>
    {journal.length ? <div className="journal-entries">{journal.map(entry=><article className="journal-entry" key={entry.id}><span>{entry.date}</span><p>{entry.text}</p><button onClick={()=>setJournal(items=>items.filter(x=>x.id!==entry.id))}>Delete</button></article>)}</div> : <p className="muted-copy">Your personal reflections will appear here.</p>}
  </div>;

  const renderProfile = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">YOUR SPACE</span><h1>A practice that feels like yours.</h1><p>Make Tattva comfortable for your daily rhythm.</p></div>
    <section className="settings-card"><div className="settings-row"><div className="settings-icon"><Heart size={18}/></div><div className="settings-copy"><b>Your name</b><small>Used for your welcome message</small></div></div><input className="settings-input" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Enter your name (optional)"/></section>
    <section className="settings-card"><div className="settings-row"><div className="settings-icon"><Languages size={18}/></div><div className="settings-copy"><b>Reading language</b><small>Choose the translation shown on verse cards</small></div></div><div className="segmented"><button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>English</button><button className={language==='hi'?'selected':''} onClick={()=>setLanguage('hi')}>हिन्दी</button></div></section>
    <section className="settings-card"><div className="settings-row"><div className="settings-icon">{theme==='dark'?<Moon size={18}/>:<Sun size={18}/>}</div><div className="settings-copy"><b>Appearance</b><small>Choose a calm reading environment</small></div></div><div className="segmented"><button className={theme==='dark'?'selected':''} onClick={()=>setTheme('dark')}>Dark</button><button className={theme==='light'?'selected':''} onClick={()=>setTheme('light')}>Light</button></div></section>
    <section className="settings-card"><div className="settings-row"><div className="settings-icon"><Timer size={18}/></div><div className="settings-copy"><b>Daily reminder</b><small>Reminder preference (notification scheduling coming later)</small></div></div><button className={reminder?'toggle on':'toggle'} onClick={()=>{setReminder(v=>!v);setToast('Reminder preference updated');}}><span/></button></section>
    <section className="about-card"><Brand compact/><p>A daily companion for wisdom, devotion and inner peace.</p><span>VERSION 1.0 · BUILT FOR MINDFUL MOMENTS</span></section>
    <div className="privacy-note"><Check size={15}/> Your bookmarks, preferences and journal stay in this browser. Clearing site data will remove them.</div>
  </div>;

  return <><div className="app-shell">
    <header className="topbar"><button className="brand-button" onClick={()=>setTab('home')} aria-label="Tattva home"><Brand/></button><div className="topbar-actions"><button className="top-icon" onClick={()=>setLanguage(l=>l==='en'?'hi':'en')} title="Switch language"><Languages size={17}/></button><button className="top-icon" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} title="Switch theme">{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
    <main>{tab==='home'?renderHome():tab==='wisdom'?renderWisdom():tab==='chat'?renderChat():tab==='practice'?renderPractice():tab==='saved'?renderSaved():renderProfile()}</main>
    <footer className="app-footer"><Brand compact/><span>ANCIENT WISDOM · EVERYDAY LIFE</span></footer>
    <nav className="bottom-nav" aria-label="Main navigation">{NAV.map(item=><button key={item.id} className={tab===item.id?'nav-item active':'nav-item'} onClick={()=>setTab(item.id)}><item.icon size={19} strokeWidth={tab===item.id?2:1.6}/><span>{item.label}</span></button>)}</nav>
    {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
    {practice&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget){setPractice(null);setRunning(false);}}}><section className="practice-modal" role="dialog" aria-modal="true" aria-label={practice.title}><button className="modal-close" onClick={()=>{setPractice(null);setRunning(false);}}><X size={18}/></button><div className="modal-symbol"><Wind size={28}/></div><span className="eyebrow">A QUIET MOMENT</span><h2>{practice.title}</h2><p>{practice.type==='breath'?'Breathe in gently. Exhale slowly. Let your attention rest on this moment.':'Sit comfortably. Let your shoulders soften and allow the mind to settle.'}</p>{practice.type==='breath'?<div className={running?'breath-orb breathing':'breath-orb'}><span>{running?'Breathe':'Ready'}</span></div>:<div className="timer-display">{formatTime(seconds)}</div>}<div className="timer-controls"><button className="primary-button" onClick={()=>{if(seconds===0)setSeconds(practice.type==='breath'?180:300);setRunning(v=>!v);}}>{running?<Pause size={16}/>:<Play size={16}/>} {running?'Pause':'Begin practice'}</button><button className="round-outline" onClick={()=>{setRunning(false);setSeconds(practice.type==='breath'?180:300);}}><RotateCcw size={16}/></button></div><span className="modal-footnote">There is no need to get it perfect. Simply begin.</span></section></div>}
  </div>
    {introPhase !== 'done' && <div className={`sacred-intro ${introPhase === 'exit' ? 'is-leaving' : ''}`} role="status" aria-live="polite" aria-label="Opening Tattva">
      <div className="intro-cosmos" aria-hidden="true"><span className="intro-ring ring-one"/><span className="intro-ring ring-two"/><span className="intro-ring ring-three"/><span className="intro-lotus">✺</span><span className="intro-om">ॐ</span></div>
      <div className="intro-mantra" lang="sa">ॐ नमो भगवते वासुदेवाय</div>
      <div className="intro-transliteration">OM NAMO BHAGAVATE VĀSUDEVĀYA</div>
      <div className="intro-rule"><span/></div>
      <div className="intro-brand">TATTVA</div>
      <div className="intro-subtitle">WISDOM · DEVOTION · INNER PEACE</div>
    </div>}
  </>;
}

export default App;