import {loginSchema,isSameOrigin,authJson} from '@/lib/auth/validation';
import {authConfig,provider,membership,sessionHeader,SESSION_COOKIE} from '@/lib/auth/server';
export async function POST(req:Request){
 if(!isSameOrigin(req))return authJson({error:'Permintaan tidak diizinkan.'},403);
 if(!authConfig())return authJson({error:'Login email belum diaktifkan. Hubungi pengelola Ralia untuk menyiapkan akses.'},503);
 try{const parsed=loginSchema.safeParse(await req.json());if(!parsed.success)return authJson({error:'Periksa format email dan isi password.'},400);
 const response=await provider('token?grant_type=password',parsed.data);
 if(response.status===429)return authJson({error:'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.'},429);
 if(!response.ok)return authJson({error:'Email atau password tidak sesuai, atau akses belum tersedia.'},401);
 const session=await response.json() as {access_token:string;expires_in:number;user:{id:string}};
 if(!session.access_token||!await membership(session.user.id))return authJson({error:'Email atau password tidak sesuai, atau akses belum tersedia.'},401);
 const result=authJson({ok:true});result.headers.append('Set-Cookie',sessionHeader(SESSION_COOKIE,session.access_token,req,Math.min(3600,session.expires_in)));return result;
 }catch{return authJson({error:'Layanan masuk belum dapat dihubungi. Coba lagi nanti.'},503)}
}
