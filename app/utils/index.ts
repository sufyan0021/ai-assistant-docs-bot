// lib/schemas/auth.ts
import { z } from "zod";

export const messagesSchema = z.array(z.object(
    { role: z.enum(['user', 'assistant']), content: z.string() }
));

// Infer TypeScript types directly from the runtime schema
export type MessagesInput = z.infer<typeof messagesSchema>;
