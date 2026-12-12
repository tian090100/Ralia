import Workspace from './workspace';
import {currentUser} from '@/lib/auth/server';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Home(){if(!await currentUser())redirect('/login');return <Workspace/>}
