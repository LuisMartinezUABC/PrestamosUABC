import { categories } from "./data/categories";
import { products } from "./data/products";
import { PrismaClient, Role, StatusOptions } from "@prisma/client";
import bcrypt from "bcryptjs";


const prisma = new PrismaClient();

async function main() {
    try {
        for (const category of categories) {
            await prisma.category.create({ data: category });
        }

        // Ensure a default admin exists for login
        const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@uabc.edu.mx';
        const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
        const adminIdentifier = process.env.SEED_ADMIN_IDENTIFIER || '00000001';

        const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
        if (!existing) {
            const passwordHash = await bcrypt.hash(adminPassword, 10);
            await prisma.user.create({
                data: {
                    name: 'Admin User',
                    firstName: 'Admin',
                    lastName: 'User',
                    email: adminEmail,
                    identifier: adminIdentifier,
                    passwordHash,
                    role: Role.ADMIN,
                    isApproved: true,
                },
            });
            console.log(`Seeded admin user => ${adminEmail} / ${adminPassword}`);
        }

        // Build a map of category slug -> id to connect products
        const categoryRows = await prisma.category.findMany()
        const categoryBySlug = new Map(categoryRows.map(c => [c.slug, c.id]))

        // Seed or update products by unique code; omit image as requested
        for (const product of products) {
            const categoryId = categoryBySlug.get(product.categorySlug)
            if (!categoryId) {
                console.warn(`Category not found for product ${product.name} -> ${product.categorySlug}`)
                continue
            }
            await prisma.product.upsert({
                where: { code: product.code },
                update: {
                    name: product.name,
                    description: product.description,
                    stock: product.stock,
                    status: product.status as StatusOptions,
                    categoryId,
                    image: null,
                },
                create: {
                    name: product.name,
                    code: product.code,
                    description: product.description,
                    stock: product.stock,
                    status: product.status as StatusOptions,
                    categoryId,
                    // image intentionally omitted
                },
            })
        }
    } catch (error) {
        console.error(error);

    }
}


main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (error) => {
        console.error(error);
        await prisma.$disconnect();
        process.exit(1);
    });