import {cookies} from 'next/headers';
import {isSameOrigin,authJson} from '@/lib/auth/validation';
import {provider,authConfig,SESSION_COOKIE,RESET_COOKIE,sessionHeader} from '@/lib/auth/server';
export async function POST(req:Request){if(!isSameOrigin(req))return authJson({error:'Permintaan tidak diizinkan.'},403);const token=(await cookies()).get(SESSION_COOKIE)?.value;try{if(token&&authConfig())await provider('logout?scope=local',{},token)}catch{}const result=authJson({ok:true});for(const name of [SESSION_COOKIE,RESET_COOKIE])result.headers.append('Set-Cookie',sessionHeader(name,'',req,0));return result}
