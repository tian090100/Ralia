import {z} from 'zod';
export const billingActionSchema=z.discriminatedUnion('action',[
 z.object({action:z.literal('add_item'),id:z.string().uuid(),booking:z.string().min(1),version:z.number().int().nonnegative(),name:z.string().trim().min(1).max(100),quantity:z.number().int().min(1).max(1000),price:z.number().int().min(1).max(100000000)}),
 z.object({action:z.literal('void_item'),id:z.string().uuid(),booking:z.string().min(1),version:z.number().int().nonnegative(),reason:z.string().trim().min(3).max(250)}),
 z.object({action:z.enum(['close','reopen']),booking:z.string().min(1),version:z.number().int().nonnegative(),reason:z.string().trim().max(250).default('')})
]);
export const bookingWithBill="SELECT b.*,b.total AS slot_total,t.order_status,t.slot_count,t.total AS invoice_total,t.court_total,t.extras,t.paid,t.state AS bill_state,t.version AS bill_version FROM bookings b JOIN booking_balances t ON t.booking=b.order_id AND t.venue=b.venue";
export function billedBooking<T extends {total:number;invoice_total:number}>(b:T){return {...b,total:b.invoice_total}}
export function billingError(message:string){
 if(message.includes('BILL_ITEMS_PENDING'))return 'Booking masih memiliki item tambahan. Pemilik perlu membatalkan item dan menyelesaikan refund sebelum membatalkan booking.';
 if(message.includes('BILL_REFUND_FIRST'))return 'Pembatalan membuat pembayaran melebihi total baru. Catat refund selisih terlebih dahulu, lalu ulangi pembatalan.';
 if(message.includes('BILL_UNSETTLED'))return 'Selesaikan sesi bermain dan lunasi tagihan sebelum menutupnya.';
 if(message.includes('BILL_LOCKED'))return 'Tagihan dikunci atau booking dibatalkan. Pemilik dapat membuka koreksi pada tagihan tertutup.';
 if(message.includes('BILL_'))return 'Tagihan berubah atau data tidak valid. Muat ulang sebelum mencoba lagi.';
 return null;
}
