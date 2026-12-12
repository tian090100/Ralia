'use client';
import {Button} from '@/components/ui/button';
export function ReceiptPrint(){return <div className="print:hidden"><Button onClick={()=>window.print()}>Cetak / simpan PDF</Button></div>}
