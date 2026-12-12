import {env} from 'cloudflare:workers';
import {cookies} from 'next/headers';
import {database} from '@/lib/storage';
import {getChatGPTUser} from '@/app/chatgpt-auth';
export const SESSION_COOKIE='ralia_session';
export const RESET_COOKIE='ralia_password_setup';
export function authConfig(){const e=env as unknown as Record<string,string|undefined>;const url=e.RALIA_AUTH_URL,key=e.RALIA_AUTH_PUBLIC_KEY,origin=e.RALIA_APP_ORIGIN;if(!url&&!key&&!origin)return null;if(!url||!key||!origin)throw Error('Incomplete authentication configuration');const parsed=new URL(url);if(parsed.protocol!=='https:')throw Error('Invalid auth URL');return {url:parsed.origin,key,origin:new URL(origin).origin}}
export async function provider(path:string,body?:unknown,token?:string,method?:string){const config=authConfig();if(!config)throw Error('AUTH_NOT_CONFIGURED');return fetch(config.url+'/auth/v1/'+path,{method:method||(body?'POST':'GET'),headers:{apikey:config.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)})}
export async function membership(userId:string){return database().prepare("SELECT m.venue,v.owner,m.role FROM auth_memberships m JOIN venues v ON v.id=m.venue WHERE m.user_id=? AND m.active=1 AND m.role IN ('OWNER','STAFF')").bind(userId).first<{venue:string;owner:string;role:'OWNER'|'STAFF'}>()}
export async function currentUser(){
 // The configured provider replaces platform identity; it never falls back on failed authentication.
 if(!authConfig()){const user=await getChatGPTUser();return user?{...user,actorId:user.userId,role:'OWNER' as const}:null;}
 const token=(await cookies()).get(SESSION_COOKIE)?.value;if(!token)return null;
 const response=await provider('user',undefined,token);if(!response.ok)return null;const user=await response.json() as {id:string;email?:string};
 const access=await membership(user.id);if(!access)return null;
 return {userId:access.owner,actorId:user.id,role:access.role,displayName:user.email||'Pemilik',email:user.email||'',fullName:null};
}
export function sessionHeader(name:string,token:string,req:Request,maxAge=3600){return `${name}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${new URL(req.url).protocol==='https:'?'; Secure':''}`}


export function isOperator(actorId:string){const ids=(env as unknown as Record<string,string|undefined>).RALIA_OPERATOR_IDS?.split(',').map(s=>s.trim())||[];return ids.includes(actorId)}
export async function inviteStaff(email:string){const config=authConfig();const key=(env as unknown as Record<string,string|undefined>).RALIA_AUTH_ADMIN_KEY;if(!config||!key)throw Error('INVITES_NOT_CONFIGURED');return fetch(config.url+'/auth/v1/invite',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({email}),signal:AbortSignal.timeout(15000)})}
