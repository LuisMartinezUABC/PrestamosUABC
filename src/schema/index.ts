import { z } from "zod"


export const OrderSchema = z.object({
    total: z.coerce.number().int().min(1, "No hay productos en tu pedido"),
    userId: z.coerce.number().int().optional(),
    order: z.array(z.object({
        id: z.coerce.number().int(),
        quantity: z.coerce.number().int().min(1)
    })).min(1, "No hay productos en tu pedido")
})


export const OrderIdSchema = z.object({
    orderId: z.string().trim().min(1, { message: 'El id de la solicitud es obligatorio' })
})

export const SearchSchema = z.object({
    search: z.string().trim().min(1, "Escribe al menos 3 caracteres para buscar")
})

export const ProductSchema = z.object({
    name: z.string().trim().min(1, { message: 'El nombre del producto es obligatorio' }),
    code: z.string().trim().optional(),
    description: z.string().trim().min(1, { message: 'La descripción es obligatoria' }),
    stock: z.coerce.number().int().min(0, { message: 'El stock no puede ser negativo' }),
    status: z.enum(['AVAILABLE', 'OUT_OF_STOCK', 'MAINTENANCE', 'OUT_OF_SERVICE']),
    categoryId: z.coerce.number().int().min(1, { message: 'La categoría es obligatoria' }),
    image: z.string().url('La imagen debe ser una URL válida').optional()
})

// Category schema shared between client forms and server actions
export const CategorySchema = z.object({
    name: z.string().trim().min(1, { message: 'El nombre es obligatorio' }),
    image: z.string().url('La imagen debe ser una URL válida').optional(),
})

// User schemas
const emailUabc = z.string().trim().toLowerCase().email('Correo inválido').refine(v => v.endsWith('@uabc.edu.mx'), {
    message: 'El correo debe terminar en @uabc.edu.mx'
})

export const UserRegisterSchema = z.object({
    firstName: z.string().trim().min(1, { message: 'El nombre es obligatorio' }),
    lastName: z.string().trim().min(1, { message: 'El apellido es obligatorio' }),
    identifier: z.string().trim().min(1, { message: 'El número de identificación es obligatorio' }).regex(/^\d+$/, { message: 'El número de identificación debe contener solo números' }),
    email: emailUabc,
    role: z.enum(['STUDENT', 'TEACHER']),
    password: z.string().min(6, { message: 'El password debe tener al menos 6 caracteres' }),
    confirmPassword: z.string().min(6, { message: 'Confirma tu password' }),
}).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Los passwords no coinciden', path: ['confirmPassword'] })
    }
})

export const AdminUserSchema = z.object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    identifier: z.string().trim().min(1).regex(/^\d+$/, { message: 'El número de identificación debe contener solo números' }),
    email: emailUabc,
    role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']),
    password: z.string().min(6).optional(), // solo si se quiere actualizar
})

export const AdminCreateSchema = z.object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    identifier: z.string().trim().min(1).regex(/^\d+$/, { message: 'El número de identificación debe contener solo números' }),
    email: emailUabc,
    role: z.literal('ADMIN'),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
}).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Los passwords no coinciden', path: ['confirmPassword'] })
    }
})

// Penalty schema
export const PenaltySchema = z.object({
    userId: z.coerce.number().int().min(1, { message: 'Usuario requerido' }),
    reason: z.string().trim().min(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    mode: z.enum(['DAYS', 'UNLIMITED']),
    days: z.coerce.number().int().min(1).max(7).optional()
}).superRefine((data, ctx) => {
    if (data.mode === 'DAYS' && (data.days == null)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Selecciona días (1-7)', path: ['days'] })
    }
    if (data.mode === 'UNLIMITED' && data.days != null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'No se deben especificar días para ilimitado', path: ['days'] })
    }
})