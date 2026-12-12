import {LoginForm} from '@/components/auth/login-form';
import {authConfig} from '@/lib/auth/server';
export const dynamic='force-dynamic';
export const metadata={title:'Masuk — Ralia'};
export default function LoginPage(){return <><LoginForm/>{!authConfig()&&<aside className="auth-preview-note">Login email sedang disiapkan. <a href="/signin-with-chatgpt?return_to=/" target="_top">Buka workspace evaluasi</a></aside>}</>}
