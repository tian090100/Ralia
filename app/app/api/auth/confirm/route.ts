import {z} from 'zod';
import {isSameOrigin,authJson} from '@/lib/auth/validation';
import {provider,authConfig,RESET_COOKIE,sessionHeader,membership} from '@/lib/auth/server';
export async function POST(req:Request){if(!isSameOrigin(req))return authJson({error:'Permintaan tidak diizinkan.'},403);if(!authConfig())return authJson({error:'Layanan akun belum diaktifkan.'},503);try{
const parsed=z.object({token_hash:z.string().min(16).max(512),type:z.enum(['invite','recovery'])}).safeParse(await req.json());if(!parsed.success)return authJson({error:'Tautan tidak valid.'},400);
const response=await provider('verify',parsed.data);if(!response.ok)return authJson({error:'Tautan tidak valid, sudah dipakai, atau kedaluwarsa.'},400);const data=await response.json() as {access_token:string;user:{id:string}};if(!await membership(data.user.id))return authJson({error:'Akses venue belum disiapkan. Hubungi pengelola.'},403);
const result=authJson({ok:true});result.headers.append('Set-Cookie',sessionHeader(RESET_COOKIE,data.access_token,req,600));return result;
}catch{return authJson({error:'Tautan belum dapat diproses.'},503)}}
