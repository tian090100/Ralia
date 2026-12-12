import {cookies} from 'next/headers';
import {z} from 'zod';
import {isSameOrigin,authJson} from '@/lib/auth/validation';
import {provider,RESET_COOKIE,SESSION_COOKIE,sessionHeader,membership} from '@/lib/auth/server';
export async function POST(req:Request){if(!isSameOrigin(req))return authJson({error:'Permintaan tidak diizinkan.'},403);try{
const token=(await cookies()).get(RESET_COOKIE)?.value;if(!token)return authJson({error:'Buka tautan undangan atau pemulihan yang masih berlaku.'},401);
const parsed=z.object({password:z.string().min(12).max(128)}).safeParse(await req.json());if(!parsed.success)return authJson({error:'Gunakan password 12–128 karakter.'},400);
const checked=await provider('user',undefined,token);if(!checked.ok)return authJson({error:'Sesi pemulihan berakhir. Minta tautan baru.'},401);const user=await checked.json() as {id:string};if(!await membership(user.id))return authJson({error:'Akses akun tidak tersedia.'},403);
const updated=await provider('user',parsed.data,token,'PUT');if(!updated.ok)return authJson({error:'Password ditolak. Gunakan password lain atau minta tautan baru.'},400);
await provider('logout?scope=global',{},token);const result=authJson({ok:true});for(const name of [SESSION_COOKIE,RESET_COOKIE])result.headers.append('Set-Cookie',sessionHeader(name,'',req,0));return result;
}catch{return authJson({error:'Password belum dapat diperbarui.'},503)}}
