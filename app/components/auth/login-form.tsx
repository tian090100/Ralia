'use client';
import {useState,type FormEvent} from 'react';
import {Eye,EyeOff,ArrowRight,ArrowLeft,ShieldCheck,CalendarDays} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';

export function LoginForm({recovery=false}:{recovery?:boolean}) {
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false);
 async function submit(event:FormEvent){event.preventDefault();if(busy)return;setBusy(true);setError('');try{
  const response=await fetch(recovery?'/api/auth/recovery':'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(recovery?{email}:{email,password})});
  const result=await response.json() as {error?:string};if(!response.ok)throw Error(result.error||'Permintaan belum berhasil. Silakan coba lagi.');
  if(recovery)setSent(true);else{setPassword('');window.location.assign('/')}
 }catch(reason){setError(reason instanceof Error?reason.message:'Tidak dapat terhubung. Silakan coba lagi.')}finally{setBusy(false)}}
 return <main className="auth-page"><section className="auth-story" aria-label="Ralia untuk pengelola venue"><a href="/login" className="brand auth-brand"><span className="brand-mark">r</span>ralia</a><div className="auth-story-copy"><span className="auth-eyebrow">RUANG KENDALI VENUE ANDA</span><h1>Siap untuk<br/>permainan berikutnya.</h1><p>Jadwal yang tertata. Lapangan yang terkelola.<br/>Semua dimulai dari satu tempat.</p><div className="auth-court-art" aria-hidden="true"><div/><span/></div></div><div className="auth-story-footer"><CalendarDays size={17}/><span>Badminton · Futsal · Padel · dan lainnya</span></div></section>
 <section className="auth-form-side"><a href="/login" className="brand auth-mobile-brand"><span className="brand-mark">r</span>ralia</a><div className="auth-form-wrap"><div className="auth-lock"><ShieldCheck size={22}/></div><h2>{recovery?'Lupa password?':'Selamat datang kembali'}</h2><p className="auth-description">{recovery?'Masukkan email akun Anda untuk meminta tautan pemulihan password.':'Masuk untuk mengelola jadwal dan aktivitas venue Anda.'}</p>
 {sent?<div role="status" className="auth-success"><strong>Permintaan diterima.</strong><p>Jika email tersebut terdaftar dan dapat menerima pemulihan, tautan akan dikirim. Periksa kotak masuk serta folder spam.</p></div>:<form onSubmit={submit} className="auth-form" data-testid={recovery?'recovery-form':'login-form'}>
 <label className="field" htmlFor="auth-email">Email<Input id="auth-email" type="email" autoComplete="username" required maxLength={254} placeholder="nama@venue.com" value={email} disabled={busy} onChange={e=>setEmail(e.target.value)} aria-describedby={error?'auth-error':undefined}/></label>
 {!recovery&&<div><div className="auth-password-label"><label htmlFor="auth-password">Password</label><a href="/lupa-password">Lupa password?</a></div><div className="auth-password"><Input id="auth-password" type={visible?'text':'password'} autoComplete="current-password" required maxLength={256} placeholder="Masukkan password" value={password} disabled={busy} onChange={e=>setPassword(e.target.value)} aria-describedby={error?'auth-error':undefined}/><button type="button" disabled={busy} onClick={()=>setVisible(!visible)} aria-label={visible?'Sembunyikan password':'Tampilkan password'} aria-pressed={visible}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>}
 {error&&<p id="auth-error" className="form-error" role="alert">{error}</p>}<Button className="auth-submit" type="submit" disabled={busy} data-testid="auth-submit">{busy?'Memproses…':recovery?'Kirim tautan pemulihan':'Masuk'}{!busy&&<ArrowRight size={17}/>}</Button></form>}
 {recovery?<a className="auth-back" href="/login"><ArrowLeft size={16}/>Kembali ke halaman masuk</a>:<div className="auth-invite-note"><strong>Akses melalui undangan</strong><p>Belum memiliki akun? Hubungi pemilik venue atau tim Ralia untuk mendapatkan undangan.</p></div>}
 </div><p className="auth-footnote">Ralia · Sistem pengelolaan venue olahraga</p></section></main>
}

