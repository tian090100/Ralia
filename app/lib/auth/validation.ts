import {z} from 'zod';
export const loginSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(1).max(256)});
export const recoverySchema=z.object({email:z.string().trim().email().max(254)});
export function isSameOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin}
export const authJson=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
