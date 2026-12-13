import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
export default function Auth({mode='login'}) {
 const [params]=useSearchParams(); const [role,setRole]=useState(params.get('role')||'tourist')
 const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [name,setName]=useState('')
 const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false); const navigate=useNavigate()
 async function submit(e){e.preventDefault();setMessage('');if(!supabase){setMessage('Add your Supabase URL and anon key to frontend/.env first.');return}
 setBusy(true)
 try {
   if(mode==='login'){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;navigate('/')}
   else {const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,role}}});if(error)throw error;setMessage(data.session?'Account created.':'Account created. Check your email to confirm your address.')}
 } catch(err){setMessage(err.message)} finally{setBusy(false)}
 }
 return <main className="auth-shell"><form className="auth-card" onSubmit={submit}><div className="eyebrow">WELCOME TO LOCALGUIDE</div><h1>{mode==='login'?'Good to see you.':'Start your journey.'}</h1><p className="muted">{mode==='login'?'Log in to continue exploring.':'Create an account as a traveller or local guide.'}</p>
 {mode==='register'&&<><label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label><label>Account type<select value={role} onChange={e=>setRole(e.target.value)}><option value="tourist">Tourist</option><option value="guide">Local guide</option></select></label></>}
 <label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input required minLength="8" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
 <button className="btn btn-green full-btn" disabled={busy}>{busy?'Please wait…':mode==='login'?'Log in':'Create account'}</button>{message&&<p className="form-message">{message}</p>}
 <p className="auth-switch">{mode==='login'?"New to LocalGuide?":'Already have an account?'} <Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create an account':'Log in'}</Link></p>
 </form></main>
}
