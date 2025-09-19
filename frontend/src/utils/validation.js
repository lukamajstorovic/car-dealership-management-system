import { z } from 'zod';

export const carSchema = z.object({
  brand: z.string().min(1, 'Brand is required').max(50, 'Brand must be less than 50 characters'),
  model: z.string().min(1, 'Model is required').max(50, 'Model must be less than 50 characters'),
  year: z.number()
    .min(1900, 'Year must be 1900 or later')
    .max(new Date().getFullYear() + 1, `Year cannot be later than ${new Date().getFullYear() + 1}`),
  price: z.number()
    .min(0, 'Price must be positive')
    .max(10000000, 'Price must be less than 10,000,000'),
});

