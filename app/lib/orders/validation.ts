import {z} from 'zod';
import {dateSchema} from '@/lib/domain';
export const orderSchema=z.object({
 action:z.literal('book_order'),id:z.string().uuid(),name:z.string().trim().min(2).max(80),phone:z.string().trim().max(30),
 slots:z.array(z.object({court:z.string().min(1),day:dateSchema,start:z.number().int().min(0).max(1439),duration:z.number().int().positive().max(1440)})).min(1).max(20)
});
export type OrderInput=z.infer<typeof orderSchema>;
