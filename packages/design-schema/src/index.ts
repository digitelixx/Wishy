import { z } from 'zod';

export const ElementPermissionsSchema = z.object({
  editText: z.boolean().default(false),
  changeFont: z.boolean().default(false),
  changeFontSize: z.boolean().default(false),
  changeColor: z.boolean().default(false),
  move: z.boolean().default(true),
  resize: z.boolean().default(true),
  rotate: z.boolean().default(true),
  replaceImage: z.boolean().default(false),
  delete: z.boolean().default(false),
});

export const BaseElementSchema = z.object({
  id: z.string().min(1),
  left: z.number().default(0),
  top: z.number().default(0),
  width: z.number().positive(),
  height: z.number().positive(),
  angle: z.number().default(0),
  visible: z.boolean().default(true),
  permissions: ElementPermissionsSchema.default({}),
});

export const TextElementSchema = BaseElementSchema.extend({
  type: z.enum(['text', 'textbox']),
  text: z.string(),
  fontFamily: z.string().min(1).default('Inter'),
  fontSize: z.number().positive().default(32),
  fontWeight: z.union([z.string(), z.number()]).default('400'),
  fill: z.string().default('#111827'),
});

export const ImageElementSchema = BaseElementSchema.extend({
  type: z.enum(['image', 'decorative']),
  src: z.string().min(1),
});

export const ShapeElementSchema = BaseElementSchema.extend({
  type: z.literal('shape'),
  shape: z.enum(['rect', 'circle', 'line']).default('rect'),
  fill: z.string().default('#e2e8f0'),
  stroke: z.string().optional(),
});

export const DesignElementSchema = z.union([
  TextElementSchema,
  ImageElementSchema,
  ShapeElementSchema,
]);

export const CanvasDimensionsSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
});

export const BackgroundSchema = z.object({
  type: z.enum(['color', 'image']).default('color'),
  value: z.string().min(1).default('#ffffff'),
});

export const DesignDocumentSchema = z.object({
  version: z.string().default('1.0.0'),
  dimensions: CanvasDimensionsSchema,
  background: BackgroundSchema.optional(),
  objects: z.array(DesignElementSchema).min(1, 'At least one editable element is required'),
});

export type ElementPermissions = z.infer<typeof ElementPermissionsSchema>;
export type DesignElement = z.infer<typeof DesignElementSchema>;
export type DesignDocument = z.infer<typeof DesignDocumentSchema>;
