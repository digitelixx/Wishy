import { z } from 'zod';

export const CanvasDimensionsSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
});

export const DesignDocumentSchema = z.object({
  version: z.string().default('1.0.0'),
  dimensions: CanvasDimensionsSchema,
  objects: z.array(z.record(z.unknown())).default([]),
});

export type DesignDocument = z.infer<typeof DesignDocumentSchema>;
