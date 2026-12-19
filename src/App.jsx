import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Bookmark, BookmarkCheck,
  Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Flower2, Heart,
  Headphones, Home, Languages, Leaf, ListFilter, Moon, Pause, Play, Plus,
  RotateCcw, Search, Send, Settings2, Share2, Sparkles, Sun, Timer, Volume2,
  Wind, X, BookHeart, NotebookPen, Flame
} from 'lucide-react';

const VERSES = [
  { id:'2-47', chapter:2, verse:47, title:'Focus on your actions', sanskrit:'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', transliteration:'karmaṇy-evādhikāras te mā phaleṣhu kadāchana; mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi', english:'You have the right to perform your duty, but not to the fruits of your actions. Do not let the results of your work be your only motive, and do not become attached to inaction.', hindi:'तुम्हारा अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं। इसलिए कर्मफल को अपना उद्देश्य मत बनाओ और कर्म न करने में भी आसक्त मत हो।', lesson:'Give your best to the work in front of you. Let effort be your responsibility; let the outcome unfold without consuming your peace.', topic:'duty' },
  { id:'2-14', chapter:2, verse:14, title:'Meet change with steadiness', sanskrit:'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः। आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥', transliteration:'mātrā-sparśās tu kaunteya śītoṣhṇa-sukha-duḥkha-dāḥ; āgamāpāyino ’nityās tāṁs titikṣasva bhārata', english:'The contact between the senses and their objects gives rise to fleeting experiences of cold and heat, pleasure and pain. They come and go; learn to endure them with steadiness.', hindi:'हे कुन्तीपुत्र, सुख-दुःख और सर्दी-गर्मी के अनुभव आते-जाते और अनित्य हैं। उन्हें धैर्यपूर्वक सहन करना सीखो।', lesson:'A difficult moment is real, but it is not permanent. Pause before reacting and give yourself room to respond wisely.', topic:'stress' },
  { id:'6-5', chapter:6, verse:5, title:'Become your own ally', sanskrit:'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्। आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥', transliteration:'uddhared ātmanātmānaṁ nātmānam avasādayet; ātmaiva hyātmano bandhur ātmaiva ripur ātmanaḥ', english:'Lift yourself through the power of your own mind; do not let yourself fall. The mind can be your friend, and the mind can be your enemy.', hindi:'मनुष्य को अपने द्वारा अपना उत्थान करना चाहिए, स्वयं को गिराना नहीं चाहिए। मन ही मनुष्य का मित्र है और मन ही शत्रु।', lesson:'Speak to yourself with the same patience you would offer a friend. Small, steady choices can change the direction of a day.', topic:'self-growth' },
  { id:'12-15', chapter:12, verse:15, title:'Cultivate a peaceful presence', sanskrit:'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः। हर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥', transliteration:'yasmān nodvijate loko lokān nodvijate cha yaḥ; harṣhāmarṣha-bhayodvegair mukto yaḥ sa cha me priyaḥ', english:'One who does not disturb others and is not disturbed by them, who remains free from agitation, fear and resentment, is dear to the Divine.', hindi:'जिससे कोई विचलित नहीं होता और जो स्वयं भी दूसरों से विचलित नहीं होता, जो हर्ष, क्रोध, भय और चिंता से मुक्त है, वह प्रिय है।', lesson:'Peace is not withdrawal from people. It is the practice of meeting others without adding unnecessary harm or agitation.', topic:'peace' },
  { id:'18-66', chapter:18, verse:66, title:'Let go and find refuge', sanskrit:'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥', transliteration:'sarva-dharmān parityajya mām ekaṁ śharaṇaṁ vraja; ahaṁ tvāṁ sarva-pāpebhyo mokṣhayiṣhyāmi mā śhuchaḥ', english:'Take refuge in the Divine alone. I will free you from the burden of past wrongs; do not grieve.', hindi:'सब प्रकार के आश्रयों को छोड़कर मेरी शरण में आओ। मैं तुम्हें समस्त पापों से मुक्त करूँगा; शोक मत करो।', lesson:'When you have done what is yours to do, allow trust to carry what you cannot control.', topic:'faith' },
  { id:'3-19', chapter:3, verse:19, title:'Act with sincerity', sanskrit:'तस्मादसक्तः सततं कार्यं कर्म समाचर। असक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः॥', transliteration:'tasmād asaktaḥ satataṁ kāryaṁ karma samāchara; asakto hy ācharan karma param āpnoti pūruṣhaḥ', english:'Therefore, always perform the work that must be done, without attachment. By acting without selfish attachment, one reaches the highest.', hindi:'इसलिए आसक्ति त्यागकर सदा कर्तव्य कर्म करो। आसक्ति रहित होकर कर्म करने से मनुष्य परम लक्ष्य को प्राप्त करता है।', lesson:'Do the next right thing with care, even when nobody is watching. Sincerity gives ordinary work meaning.', topic:'duty' }
];

const PRACTICES = [
  { id:'breath', title:'A moment to breathe', detail:'A gentle breathing reset', duration:'3 min', icon:Wind, type:'breath' },
  { id:'stillness', title:'Quiet stillness', detail:'Sit with a calm, steady mind', duration:'5 min', icon:Flower2, type:'timer' },
  { id:'gratitude', title:'Gratitude pause', detail:'Notice what is already here', duration:'2 min', icon:Heart, type:'journal' }
];
const NAV = [
  { id:'home', label:'Home', icon:Home },
  { id:'wisdom', label:'Wisdom', icon:BookOpen },
  { id:'practice', label:'Practice', icon:Flower2 },
  { id:'saved', label:'Saved', icon:Bookmark },
  { id:'profile', label:'You', icon:Heart }
];
const readStore = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };

function Brand({ compact=false }) {
  return <div className={`brand-lockup ${compact ? 'compact' : ''}`}><div className="brand-emblem"><Flower2 size={22} strokeWidth={1.35}/></div><div><div className="brand-name">tattva<span>.</span></div>{!compact && <div className="brand-caption">WISDOM · DEVOTION · INNER PEACE</div>}</div></div>;
}

function VerseCard({ verse, saved, onSave, language='en', featured=false, onOpen }) {
  const [expanded,setExpanded] = useState(false);
  return <article className={`verse-card ${featured ? 'featured' : ''}`}>
    <div className="verse-topline"><span className="eyebrow">{featured ? 'TODAY’S WISDOM' : `BHAGAVAD GITA · ${verse.chapter}.${verse.verse}`}</span><button className="icon-button" onClick={()=>onSave(verse.id)} aria-label={saved ? 'Remove bookmark' : 'Save verse'}>{saved ? <BookmarkCheck size={17}/> : <Bookmark size={17}/>}</button></div>
    <div className="verse-sanskrit" lang="sa">{verse.sanskrit}</div>
    <div className="verse-transliteration">{verse.transliteration}</div>
    <p className="verse-translation">{language === 'hi' ? verse.hindi : verse.english}</p>
    {expanded && <div className="verse-lesson"><span className="eyebrow">A THOUGHT TO CARRY</span><p>{verse.lesson}</p></div>}
    <div className="verse-bottom"><span>Bhagavad Gita · {verse.chapter}.{verse.verse}</span><button className="text-action" onClick={()=>{setExpanded(v=>!v);onOpen?.(verse);}}>{expanded ? 'Show less' : 'Reflect on this'} <ArrowRight size={14}/></button></div>
  </article>;
}

function App() {
  const [tab,setTab] = useState('home');
  const [language,setLanguage] = useState(()=>localStorage.getItem('tattva-language') || 'en');
  const [theme,setTheme] = useState(()=>localStorage.getItem('tattva-theme') || 'light');
  const [saved,setSaved] = useState(()=>readStore('tattva-saved',[]));
  const [journal,setJournal] = useState(()=>readStore('tattva-journal',[]));
  const [query,setQuery] = useState('');
  const [topic,setTopic] = useState('all');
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
  const [displayName,setDisplayName] = useState(()=>localStorage.getItem('tattva-name') || '');

  useEffect(()=>{ localStorage.setItem('tattva-saved',JSON.stringify(saved)); },[saved]);
  useEffect(()=>{ localStorage.setItem('tattva-journal',JSON.stringify(journal)); },[journal]);
  useEffect(()=>{ localStorage.setItem('tattva-language',language); },[language]);
  useEffect(()=>{ localStorage.setItem('tattva-theme',theme); document.documentElement.dataset.theme=theme; },[theme]);
  useEffect(()=>{ localStorage.setItem('tattva-name',displayName); },[displayName]);
  useEffect(()=>{ if(!running) return undefined; const id=setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0;}return s-1;}),1000); return ()=>clearInterval(id); },[running]);
  useEffect(()=>{ if(!toast) return undefined; const id=setTimeout(()=>setToast(''),2400); return ()=>clearTimeout(id); },[toast]);

  const toggleSave = id => setSaved(items=>items.includes(id) ? items.filter(x=>x!==id) : [...items,id]);
  const filteredVerses = useMemo(()=>VERSES.filter(v=>(topic==='all'||v.topic===topic) && (query==='' || [v.title,v.english,v.hindi,v.topic,v.id].join(' ').toLowerCase().includes(query.toLowerCase()))),[query,topic]);
  const savedVerses = VERSES.filter(v=>saved.includes(v.id));
  const openPractice = item => { setPractice(item); setSeconds(item.type==='breath'?180:item.type==='journal'?120:300); setRunning(false); };
  const saveJournal = () => { if(!journalText.trim()) return; setJournal(items=>[{id:Date.now(),text:journalText.trim(),date:new Date().toLocaleDateString()},...items]);setJournalText('');setToast('Reflection saved on this device'); };
  const formatTime = value => `${Math.floor(value/60).toString().padStart(2,'0')}:${(value%60).toString().padStart(2,'0')}`;
  const shareVerse = async verse => { const text=`${verse.sanskrit}\n\n${verse.english}\n\nBhagavad Gita ${verse.chapter}.${verse.verse} · Tattva`; try { if(navigator.share) await navigator.share({title:'A thought from the Bhagavad Gita',text}); else {await navigator.clipboard.writeText(text);setToast('Verse copied to clipboard');} } catch {} };

  const renderHome = () => <div className="page-content">
    <section className="welcome-row"><div><div className="eyebrow">A LITTLE SPACE FOR YOURSELF</div><h1>{displayName ? `Welcome, ${displayName}.` : 'Good to see you.'}</h1><p>Take a breath. Return to what matters.</p></div><div className="sun-mark"><Sun size={25}/></div></section>
    <section className="daily-hero">
      <div className="hero-art"><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-lotus"><Flower2 size={86} strokeWidth={0.8}/></div><span className="hero-om">ॐ</span></div>
      <div className="hero-copy"><span className="eyebrow gold">YOUR DAILY MOMENT</span><h2>Wisdom for the life you’re living.</h2><p>Ancient teachings, gently brought into the present.</p><button className="primary-button" onClick={()=>{setTab('wisdom');setActiveVerse(VERSES[0]);}}>Explore today’s wisdom <ArrowRight size={15}/></button></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">PAUSE · READ · REFLECT</span><h2>Verse of the day</h2></div><button className="subtle-link" onClick={()=>setTab('wisdom')}>All wisdom <ArrowRight size={14}/></button></div>
      <VerseCard verse={VERSES[0]} saved={saved.includes(VERSES[0].id)} onSave={toggleSave} language={language} featured/>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">MAKE SPACE FOR PEACE</span><h2>A practice for today</h2></div><button className="subtle-link" onClick={()=>setTab('practice')}>See all <ArrowRight size={14}/></button></div>
      <div className="practice-grid">{PRACTICES.map(item=><button className="practice-tile" key={item.id} onClick={()=>item.type==='journal'?setTab('practice'):openPractice(item)}><span className="tile-icon"><item.icon size={20}/></span><span className="tile-title">{item.title}</span><span className="tile-detail">{item.detail}</span><span className="tile-time"><Clock3 size={12}/>{item.duration}</span></button>)}</div>
    </section>
    <section className="quote-strip"><Sparkles size={18}/><p>“You are not here to control every outcome. You are here to meet each moment with awareness.”</p></section>
  </div>;

  const renderWisdom = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">THE WISDOM LIBRARY</span><h1>Explore wisdom.</h1><p>Read a verse. Understand its meaning. Carry its lesson into your day.</p></div>
    <div className="library-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by verse, feeling or topic…"/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search"><X size={16}/></button>}</div>
    <div className="filter-row"><ListFilter size={15}/>{['all','duty','stress','peace','self-growth','faith'].map(t=><button key={t} className={topic===t?'filter-chip active':'filter-chip'} onClick={()=>setTopic(t)}>{t==='all'?'All':t.replace('-',' ')}</button>)}</div>
    <div className="library-note"><BookOpen size={18}/><div><b>Bhagavad Gita</b><span>A curated starter collection · English & Hindi</span></div><ChevronDown size={16}/></div>
    <div className="verse-list">{filteredVerses.map(v=><VerseCard key={v.id} verse={v} saved={saved.includes(v.id)} onSave={toggleSave} language={language}/>)}</div>
    {filteredVerses.length===0&&<div className="empty-state"><Search size={28}/><h3>No verses found</h3><p>Try another word or choose a different topic.</p></div>}
    <p className="content-disclaimer">This is an introductory selection of verses, not a complete critical edition. Translation wording and interpretation can vary by tradition and translator.</p>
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
    <section className="section-block journal-section" id="journal-box"><div className="section-heading"><div><span className="eyebrow">WRITE WITHOUT JUDGEMENT</span><h2>Daily reflection</h2></div><NotebookPen size={20}/></div>
      <div className="journal-card"><label className="field-label" htmlFor="journal-entry">WHAT IS ON YOUR MIND TODAY?</label><textarea id="journal-entry" value={journalText} onChange={e=>setJournalText(e.target.value)} placeholder="Today, I am grateful for… or, something I want to let go of…"/><div className="journal-actions"><span>Saved privately on this device</span><button className="primary-button small" onClick={saveJournal} disabled={!journalText.trim()}>Save reflection <Send size={14}/></button></div></div>
    </section>
  </div>;

  const renderSaved = () => <div className="page-content">
    <div className="page-intro"><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h1>Keep what resonates.</h1><p>Your saved verses and reflections, together in one quiet place.</p></div>
    <div className="saved-subhead"><Bookmark size={17}/><h2>Saved verses</h2><span>{savedVerses.length}</span></div>
    {savedVerses.length ? <div className="verse-list">{savedVerses.map(v=><VerseCard key={v.id} verse={v} saved onSave={toggleSave} language={language}/>)}</div> : <div className="empty-state"><Bookmark size={28}/><h3>No saved verses yet</h3><p>When a teaching speaks to you, bookmark it and find it here.</p><button className="text-action" onClick={()=>setTab('wisdom')}>Explore wisdom <ArrowRight size={14}/></button></div>}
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

  return <div className="app-shell">
    <header className="topbar"><button className="brand-button" onClick={()=>setTab('home')} aria-label="Tattva home"><Brand/></button><div className="topbar-actions"><button className="top-icon" onClick={()=>setLanguage(l=>l==='en'?'hi':'en')} title="Switch language"><Languages size={17}/></button><button className="top-icon" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} title="Switch theme">{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
    <main>{tab==='home'?renderHome():tab==='wisdom'?renderWisdom():tab==='practice'?renderPractice():tab==='saved'?renderSaved():renderProfile()}</main>
    <footer className="app-footer"><Brand compact/><span>ANCIENT WISDOM · EVERYDAY LIFE</span></footer>
    <nav className="bottom-nav" aria-label="Main navigation">{NAV.map(item=><button key={item.id} className={tab===item.id?'nav-item active':'nav-item'} onClick={()=>setTab(item.id)}><item.icon size={19} strokeWidth={tab===item.id?2:1.6}/><span>{item.label}</span></button>)}</nav>
    {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
    {practice&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget){setPractice(null);setRunning(false);}}}><section className="practice-modal" role="dialog" aria-modal="true" aria-label={practice.title}><button className="modal-close" onClick={()=>{setPractice(null);setRunning(false);}}><X size={18}/></button><div className="modal-symbol"><Wind size={28}/></div><span className="eyebrow">A QUIET MOMENT</span><h2>{practice.title}</h2><p>{practice.type==='breath'?'Breathe in gently. Exhale slowly. Let your attention rest on this moment.':'Sit comfortably. Let your shoulders soften and allow the mind to settle.'}</p>{practice.type==='breath'?<div className={running?'breath-orb breathing':'breath-orb'}><span>{running?'Breathe':'Ready'}</span></div>:<div className="timer-display">{formatTime(seconds)}</div>}<div className="timer-controls"><button className="primary-button" onClick={()=>{if(seconds===0)setSeconds(practice.type==='breath'?180:300);setRunning(v=>!v);}}>{running?<Pause size={16}/>:<Play size={16}/>} {running?'Pause':'Begin practice'}</button><button className="round-outline" onClick={()=>{setRunning(false);setSeconds(practice.type==='breath'?180:300);}}><RotateCcw size={16}/></button></div><span className="modal-footnote">There is no need to get it perfect. Simply begin.</span></section></div>}
  </div>;
}

export default App;