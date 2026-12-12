import {env} from 'cloudflare:workers';
export function database(){if(!env.DB)throw Error('Penyimpanan belum tersedia. Silakan coba kembali.');return env.DB}
