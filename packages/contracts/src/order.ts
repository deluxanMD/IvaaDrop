import { z } from 'zod';

export const orderStatusSchema = z.enum([
  'placed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
