import {recoverySchema,isSameOrigin,authJson} from '@/lib/auth/validation';
import {authConfig,provider} from '@/lib/auth/server';
export async function POST(req:Request){
 if(!isSameOrigin(req))return authJson({error:'Permintaan tidak diizinkan.'},403);
 const config=authConfig();if(!config)return authJson({error:'Pemulihan email belum diaktifkan. Hubungi pengelola Ralia.'},503);
 try{const parsed=recoverySchema.safeParse(await req.json());if(!parsed.success)return authJson({error:'Masukkan alamat email yang valid.'},400);
 const response=await provider('recover?redirect_to='+encodeURIComponent(config.origin+'/atur-password'),parsed.data);
 if(response.status===429)return authJson({error:'Terlalu banyak permintaan. Coba lagi nanti.'},429);
 if(response.status>=500)return authJson({error:'Layanan pemulihan belum dapat dihubungi.'},503);
 return authJson({ok:true});
 }catch{return authJson({error:'Layanan pemulihan belum dapat dihubungi.'},503)}
}
