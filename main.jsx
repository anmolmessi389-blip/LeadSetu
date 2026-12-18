import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {Search, Wrench, GraduationCap, Home, Camera, Car, UserPlus, LayoutDashboard, ClipboardList} from 'lucide-react';
import './style.css';

const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const db=url&&key?createClient(url,key):null;
const categories=[
  {name:'Home repair',icon:Wrench,desc:'Electricians, plumbers, AC repair'},
  {name:'Education',icon:GraduationCap,desc:'Tutors and coaching'},
  {name:'Home cleaning',icon:Home,desc:'Deep cleaning and housekeeping'},
  {name:'Events',icon:Camera,desc:'Photography and event planning'},
  {name:'Automobile',icon:Car,desc:'Car and two-wheeler services'}
];
function App(){
 const [page,setPage]=useState('home'),[services,setServices]=useState([]),[leads,setLeads]=useState([]),[providers,setProviders]=useState([]),[query,setQuery]=useState(''),[category,setCategory]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const [form,setForm]=useState({business_name:'',phone:'',category:'',area:'',description:''});
 const [lead,setLead]=useState({customer_name:'',phone:'',area:'',service_id:''});
 const [session,setSession]=useState(null);
 useEffect(()=>{if(!db)return;db.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
 async function load(){
  if(!db){setServices([]);return}
  const {data,error}=await db.from('providers').select('id,business_name,category,area,description').eq('approved',true).order('created_at',{ascending:false});
  if(!error)setServices(data||[]);
 }
 useEffect(()=>{load()},[]);
 const shown=useMemo(()=>services.filter(s=>(!category||s.category===category)&&(`${s.business_name} ${s.category} ${s.area} ${s.description||''}`).toLowerCase().includes(query.toLowerCase())),[services,query,category]);
 async function register(e){
  e.preventDefault();setBusy(true);setMessage('');
  if(!db){setMessage('Database is not connected yet. Follow SETUP.md to configure Supabase.');setBusy(false);return}
  const {data,error}=await db.from('providers').insert({...form,user_id:session?.user?.id||null}).select().single();
  setMessage(error?error.message:'Registration submitted. Your listing will appear after admin approval.');
  if(!error){setForm({business_name:'',phone:'',category:'',area:'',description:''});setPage('provider')}
  setBusy(false);
 }
 async function requestLead(e){
  e.preventDefault();setBusy(true);setMessage('');
  if(!db){setMessage('Database is not connected yet. Configure Supabase first.');setBusy(false);return}
  const {error}=await db.from('leads').insert({...lead,provider_id:lead.service_id,user_id:session?.user?.id||null});
  setMessage(error?'Could not submit request: '+error.message:'Request submitted. The provider has not been contacted automatically; lead routing must be configured.');
  if(!error)setLead({customer_name:'',phone:'',area:'',service_id:''});setBusy(false);
 }
 async function auth(){
  if(!db){setMessage('Configure Supabase to enable login.');return}
  const email=prompt('Enter your email for a secure sign-in link:');if(!email)return;
  const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});
  setMessage(error?.message||'Check your email for the sign-in link.');
 }
 async function adminLoad(){
  if(!db)return setMessage('Configure Supabase first.');
  const {data,error}=await db.from('providers').select('*').order('created_at',{ascending:false});
  if(error){setMessage(error.message);return}setProviders(data||[]);
  const {data:l}=await db.from('leads').select('*').order('created_at',{ascending:false});setLeads(l||[]);
 }
 async function approve(id){const {error}=await db.from('providers').update({approved:true}).eq('id',id);setMessage(error?.message||'Provider approved.');adminLoad();load()}
 const nav=[['home','Home',Home],['browse','Find services',Search],['provider','Join as provider',UserPlus],['request','Request service',ClipboardList],['admin','Admin',LayoutDashboard]];
 return <div className="app">
  <header><div className="brand">🔵 LeadSetu</div><div className="tag">LOCAL SERVICES • INDIA</div><h1>Find help. Grow business.</h1><p>Discover trusted local services or register your business.</p><button className="light" onClick={auth}>{session?'Signed in':'Customer / Provider login'}</button></header>
  <nav>{nav.map(([id,label,Icon])=><button className={page===id?'selected':''} key={id} onClick={()=>{setPage(id);setMessage('');if(id==='admin')adminLoad()}}><Icon size={16}/>{label}</button>)}</nav>
  {message&&<div className="notice" role="status">{message}</div>}
  {page==='home'&&<main><h2>Start with LeadSetu</h2><div className="tiles">{categories.map(({name,icon:Icon,desc})=><button className="tile" key={name} onClick={()=>{setCategory(name);setPage('browse')}}><Icon/><b>{name}</b><small>{desc}</small></button>)}</div><div className="callout"><h2>Grow your local business</h2><p>Register your service, receive customer enquiries and build your local presence.</p><button onClick={()=>setPage('provider')}>Register your business</button></div><p className="muted">Launch area: Kolkata, West Bengal. Expand to other cities anytime.</p></main>}
  {page==='browse'&&<main><h2>Find local providers</h2><input placeholder="Search service or area" value={query} onChange={e=>setQuery(e.target.value)}/><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select><div className="cards">{shown.length?shown.map(s=><article className="card" key={s.id}><b>{s.business_name}</b><p>{s.category} · {s.area}</p><small>{s.description}</small><button onClick={()=>{setLead({...lead,service_id:s.id});setPage('request')}}>Request this service</button></article>):<p className="muted">{db?'No approved providers found yet.':'Connect the database and approve provider listings to show live services.'}</p>}</div></main>}
  {page==='provider'&&<main><h2>Provider registration</h2><p className="muted">Submit your business details. Listings require admin approval.</p><form onSubmit={register}><label>Business / provider name<input required value={form.business_name} onChange={e=>setForm({...form,business_name:e.target.value})}/></label><label>Mobile number<input required pattern="[0-9+ ]{10,15}" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Service category<select required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="">Select category</option>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></label><label>City / area<input required placeholder="e.g. Salt Lake, Kolkata" value={form.area} onChange={e=>setForm({...form,area:e.target.value})}/></label><label>Service description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button disabled={busy}>{busy?'Submitting…':'Submit registration'}</button></form></main>}
  {page==='request'&&<main><h2>Request a service</h2><form onSubmit={requestLead}><label>Your name<input required value={lead.customer_name} onChange={e=>setLead({...lead,customer_name:e.target.value})}/></label><label>Mobile number<input required pattern="[0-9+ ]{10,15}" value={lead.phone} onChange={e=>setLead({...lead,phone:e.target.value})}/></label><label>Your area<input required value={lead.area} onChange={e=>setLead({...lead,area:e.target.value})}/></label><label>Provider<select required value={lead.service_id} onChange={e=>setLead({...lead,service_id:e.target.value})}><option value="">Choose an approved provider</option>{services.map(s=><option value={s.id} key={s.id}>{s.business_name} — {s.area}</option>)}</select></label><button disabled={busy}>{busy?'Submitting…':'Send request'}</button></form></main>}
  {page==='admin'&&<main><h2>Admin console</h2><p className="muted">Protect admin access before launch. This screen is a starter; role-based admin policies must be configured in Supabase.</p><button onClick={adminLoad}>Refresh records</button><h3>Provider approvals</h3>{providers.map(p=><article className="card" key={p.id}><b>{p.business_name}</b><p>{p.category} · {p.area}</p><small>{p.phone}</small>{!p.approved&&<button onClick={()=>approve(p.id)}>Approve listing</button>}</article>)}<h3>Customer leads ({leads.length})</h3>{leads.map(l=><article className="card" key={l.id}>{l.customer_name} · {l.area}<p>{l.phone}</p></article>)}</main>}
  <footer>LeadSetu © 2026 · Prototype / starter build · Payment processing not enabled</footer>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(console.error));
}
