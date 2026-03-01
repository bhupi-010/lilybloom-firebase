import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function cleanup() {
  console.log("🧹 Cleaning up existing data...");

  // Delete in reverse order of dependencies to respect foreign key constraints
  await prisma.chatMessage.deleteMany();
  await prisma.chat.deleteMany();
  await prisma.report.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.cartEvent.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.address.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.restock.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.productVariantAttribute.deleteMany();
  await prisma.attributeValue.deleteMany();
  await prisma.categoryAttribute.deleteMany();
  await prisma.attribute.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Cleanup completed");
}

async function main() {
  const seedOnce = process.env.SEED_ONCE === "1";

  if (seedOnce) {
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      console.log("🌱 Already seeded (users exist), skipping.");
      return;
    }
    console.log("🌱 First-time seed (SEED_ONCE=1)...");
  } else {
    console.log("🌱 Starting database seeding...");
    await cleanup();
  }

  // 1. Create users (same defaults for dev and prod; env can override)
  const superadminEmail =
    process.env.SUPERADMIN_EMAIL || "superadmin@bhupi.com";
  const adminEmail = process.env.ADMIN_EMAIL || "admin@bhupi.com";
  const userEmail = process.env.USER_EMAIL || "user@bhupi.com";
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || "password123";

  const hashedSuperadminPassword = await bcrypt.hash(defaultPassword, 12);
  const hashedAdminPassword = await bcrypt.hash(defaultPassword, 12);
  const hashedUserPassword = await bcrypt.hash(defaultPassword, 12);

  const superadmin = await prisma.user.upsert({
    where: { email: superadminEmail },
    update: {},
    create: {
      email: superadminEmail,
      password: hashedSuperadminPassword,
      name: process.env.SUPERADMIN_NAME || "Super Admin",
      role: "SUPERADMIN",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedAdminPassword,
      name: process.env.ADMIN_NAME || "Admin User",
      role: "ADMIN",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      email: userEmail,
      password: hashedUserPassword,
      name: process.env.USER_NAME || "Regular User",
      role: "USER",
    },
  });

  // 2. Create categories (flower bouquet ecommerce)
  const bouquetsCategory = await prisma.category.upsert({
    where: { slug: "bouquets" },
    update: {},
    create: {
      name: "Bouquets",
      slug: "bouquets",
      description: "Handcrafted fresh flower bouquets",
      images: [],
    },
  });

  const freshFlowersCategory = await prisma.category.upsert({
    where: { slug: "fresh-flowers" },
    update: {},
    create: {
      name: "Fresh Flowers",
      slug: "fresh-flowers",
      description: "Single stems and fresh flower arrangements",
      images: [],
    },
  });

  const driedPreservedCategory = await prisma.category.upsert({
    where: { slug: "dried-preserved" },
    update: {},
    create: {
      name: "Dried & Preserved",
      slug: "dried-preserved",
      description: "Dried and preserved flowers that last",
      images: [],
    },
  });

  const occasionsCategory = await prisma.category.upsert({
    where: { slug: "occasions" },
    update: {},
    create: {
      name: "Occasion Bouquets",
      slug: "occasions",
      description: "Bouquets for birthdays, anniversaries, and more",
      images: [],
    },
  });

  const giftAddonsCategory = await prisma.category.upsert({
    where: { slug: "gift-addons" },
    update: {},
    create: {
      name: "Gift Add-ons",
      slug: "gift-addons",
      description: "Cards, vases, and gift extras",
      images: [],
    },
  });

  // 3. Create attributes
  const sizeAttribute = await prisma.attribute.upsert({
    where: { slug: "size" },
    update: {},
    create: {
      name: "Size",
      slug: "size",
    },
  });

  const colorAttribute = await prisma.attribute.upsert({
    where: { slug: "color" },
    update: {},
    create: {
      name: "Color",
      slug: "color",
    },
  });

  const occasionAttribute = await prisma.attribute.upsert({
    where: { slug: "occasion" },
    update: {},
    create: {
      name: "Occasion",
      slug: "occasion",
    },
  });

  // 4. Create attribute values
  // Size values
  const sizeSmall = await prisma.attributeValue.upsert({
    where: { slug: "small" },
    update: {},
    create: {
      attributeId: sizeAttribute.id,
      value: "Small",
      slug: "small",
    },
  });

  const sizeMedium = await prisma.attributeValue.upsert({
    where: { slug: "medium" },
    update: {},
    create: {
      attributeId: sizeAttribute.id,
      value: "Medium",
      slug: "medium",
    },
  });

  const sizeLarge = await prisma.attributeValue.upsert({
    where: { slug: "large" },
    update: {},
    create: {
      attributeId: sizeAttribute.id,
      value: "Large",
      slug: "large",
    },
  });

  // Color values
  const colorRed = await prisma.attributeValue.upsert({
    where: { slug: "red" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Red",
      slug: "red",
    },
  });

  const colorBlue = await prisma.attributeValue.upsert({
    where: { slug: "blue" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Blue",
      slug: "blue",
    },
  });

  const colorBlack = await prisma.attributeValue.upsert({
    where: { slug: "black" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Black",
      slug: "black",
    },
  });

  const colorWhite = await prisma.attributeValue.upsert({
    where: { slug: "white" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "White",
      slug: "white",
    },
  });

  const colorGreen = await prisma.attributeValue.upsert({
    where: { slug: "green" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Green",
      slug: "green",
    },
  });

  const colorYellow = await prisma.attributeValue.upsert({
    where: { slug: "yellow" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Yellow",
      slug: "yellow",
    },
  });

  const colorPink = await prisma.attributeValue.upsert({
    where: { slug: "pink" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Pink",
      slug: "pink",
    },
  });

  const colorLavender = await prisma.attributeValue.upsert({
    where: { slug: "lavender" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Lavender",
      slug: "lavender",
    },
  });

  const colorOrange = await prisma.attributeValue.upsert({
    where: { slug: "orange" },
    update: {},
    create: {
      attributeId: colorAttribute.id,
      value: "Orange",
      slug: "orange",
    },
  });

  // Occasion values
  const occasionBirthday = await prisma.attributeValue.upsert({
    where: { slug: "birthday" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Birthday",
      slug: "birthday",
    },
  });

  const occasionAnniversary = await prisma.attributeValue.upsert({
    where: { slug: "anniversary" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Anniversary",
      slug: "anniversary",
    },
  });

  const occasionSympathy = await prisma.attributeValue.upsert({
    where: { slug: "sympathy" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Sympathy",
      slug: "sympathy",
    },
  });

  const occasionGetWell = await prisma.attributeValue.upsert({
    where: { slug: "get-well" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Get Well",
      slug: "get-well",
    },
  });

  const occasionThankYou = await prisma.attributeValue.upsert({
    where: { slug: "thank-you" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Thank You",
      slug: "thank-you",
    },
  });

  const occasionCongratulations = await prisma.attributeValue.upsert({
    where: { slug: "congratulations" },
    update: {},
    create: {
      attributeId: occasionAttribute.id,
      value: "Congratulations",
      slug: "congratulations",
    },
  });

  // 5. Assign attributes to categories (flower bouquet ecommerce)
  // Bouquets: Size, Color, Occasion
  for (const cat of [bouquetsCategory, freshFlowersCategory, occasionsCategory]) {
    for (const attr of [sizeAttribute, colorAttribute, occasionAttribute]) {
      await prisma.categoryAttribute.upsert({
        where: {
          categoryId_attributeId: { categoryId: cat.id, attributeId: attr.id },
        },
        update: {},
        create: {
          categoryId: cat.id,
          attributeId: attr.id,
          isRequired: attr.id === sizeAttribute.id || attr.id === colorAttribute.id,
        },
      });
    }
  }
  // Dried & Preserved: Size, Color
  for (const attr of [sizeAttribute, colorAttribute]) {
    await prisma.categoryAttribute.upsert({
      where: {
        categoryId_attributeId: {
          categoryId: driedPreservedCategory.id,
          attributeId: attr.id,
        },
      },
      update: {},
      create: {
        categoryId: driedPreservedCategory.id,
        attributeId: attr.id,
        isRequired: true,
      },
    });
  }
  // Gift Add-ons: Color only
  await prisma.categoryAttribute.upsert({
    where: {
      categoryId_attributeId: {
        categoryId: giftAddonsCategory.id,
        attributeId: colorAttribute.id,
      },
    },
    update: {},
    create: {
      categoryId: giftAddonsCategory.id,
      attributeId: colorAttribute.id,
      isRequired: false,
    },
  });

  // 6. Create bouquet & flower products with variants
  const products = [
    {
      name: "Classic Red Rose Bouquet",
      slug: "classic-red-rose-bouquet",
      description: "Hand-tied bouquet of fresh red roses — perfect for anniversaries and romance",
      categoryId: bouquetsCategory.id,
      isNew: true,
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      variants: [
        {
          sku: "ROSE-RED-SM",
          price: 29.99,
          stock: 40,
          barcode: "LB001001",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeSmall.id },
            { attributeId: colorAttribute.id, valueId: colorRed.id },
            { attributeId: occasionAttribute.id, valueId: occasionAnniversary.id },
          ],
        },
        {
          sku: "ROSE-RED-MD",
          price: 49.99,
          stock: 35,
          barcode: "LB001002",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorRed.id },
            { attributeId: occasionAttribute.id, valueId: occasionAnniversary.id },
          ],
        },
        {
          sku: "ROSE-RED-LG",
          price: 79.99,
          stock: 25,
          barcode: "LB001003",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeLarge.id },
            { attributeId: colorAttribute.id, valueId: colorRed.id },
            { attributeId: occasionAttribute.id, valueId: occasionBirthday.id },
          ],
        },
      ],
    },
    {
      name: "Lilybloom Mixed Bouquet",
      slug: "lilybloom-mixed-bouquet",
      description: "Seasonal mix of lilies, roses and greens — our signature bouquet",
      categoryId: bouquetsCategory.id,
      isNew: true,
      isFeatured: true,
      isTrending: true,
      isBestSeller: false,
      variants: [
        {
          sku: "MIX-PINK-SM",
          price: 34.99,
          stock: 30,
          barcode: "LB002001",
          warehouseLocation: "COOL-2",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeSmall.id },
            { attributeId: colorAttribute.id, valueId: colorPink.id },
            { attributeId: occasionAttribute.id, valueId: occasionThankYou.id },
          ],
        },
        {
          sku: "MIX-WHITE-MD",
          price: 54.99,
          stock: 28,
          barcode: "LB002002",
          warehouseLocation: "COOL-2",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorWhite.id },
            { attributeId: occasionAttribute.id, valueId: occasionSympathy.id },
          ],
        },
      ],
    },
    {
      name: "Sunshine Yellow Bouquet",
      slug: "sunshine-yellow-bouquet",
      description: "Cheerful yellow blooms — ideal for get well and congratulations",
      categoryId: bouquetsCategory.id,
      isNew: false,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      variants: [
        {
          sku: "YELL-SM",
          price: 27.99,
          stock: 45,
          barcode: "LB003001",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeSmall.id },
            { attributeId: colorAttribute.id, valueId: colorYellow.id },
            { attributeId: occasionAttribute.id, valueId: occasionGetWell.id },
          ],
        },
        {
          sku: "YELL-MD",
          price: 44.99,
          stock: 30,
          barcode: "LB003002",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorYellow.id },
            { attributeId: occasionAttribute.id, valueId: occasionCongratulations.id },
          ],
        },
      ],
    },
    {
      name: "Lavender Dream Bouquet",
      slug: "lavender-dream-bouquet",
      description: "Soft lavender and purple tones — elegant and calming",
      categoryId: freshFlowersCategory.id,
      isNew: true,
      isFeatured: false,
      isTrending: true,
      isBestSeller: false,
      variants: [
        {
          sku: "LAV-MD",
          price: 52.99,
          stock: 22,
          barcode: "LB004001",
          warehouseLocation: "COOL-2",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorLavender.id },
            { attributeId: occasionAttribute.id, valueId: occasionThankYou.id },
          ],
        },
      ],
    },
    {
      name: "Birthday Celebration Bouquet",
      slug: "birthday-celebration-bouquet",
      description: "Vibrant mixed bouquet to make birthdays special",
      categoryId: occasionsCategory.id,
      isNew: false,
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      variants: [
        {
          sku: "BDY-MIX-SM",
          price: 39.99,
          stock: 35,
          barcode: "LB005001",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeSmall.id },
            { attributeId: colorAttribute.id, valueId: colorPink.id },
            { attributeId: occasionAttribute.id, valueId: occasionBirthday.id },
          ],
        },
        {
          sku: "BDY-MIX-LG",
          price: 69.99,
          stock: 20,
          barcode: "LB005002",
          warehouseLocation: "COOL-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeLarge.id },
            { attributeId: colorAttribute.id, valueId: colorOrange.id },
            { attributeId: occasionAttribute.id, valueId: occasionBirthday.id },
          ],
        },
      ],
    },
    {
      name: "White Lily Sympathy Bouquet",
      slug: "white-lily-sympathy-bouquet",
      description: "Peaceful white lilies and greens — for sympathy and remembrance",
      categoryId: occasionsCategory.id,
      isNew: false,
      isFeatured: true,
      isTrending: false,
      isBestSeller: false,
      variants: [
        {
          sku: "SYM-WHT-MD",
          price: 59.99,
          stock: 18,
          barcode: "LB006001",
          warehouseLocation: "COOL-2",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorWhite.id },
            { attributeId: occasionAttribute.id, valueId: occasionSympathy.id },
          ],
        },
      ],
    },
    {
      name: "Dried Lavender Bundle",
      slug: "dried-lavender-bundle",
      description: "Preserved dried lavender — long-lasting fragrance and beauty",
      categoryId: driedPreservedCategory.id,
      isNew: true,
      isFeatured: false,
      isTrending: true,
      isBestSeller: false,
      variants: [
        {
          sku: "DRY-LAV-SM",
          price: 24.99,
          stock: 50,
          barcode: "LB007001",
          warehouseLocation: "DRY-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeSmall.id },
            { attributeId: colorAttribute.id, valueId: colorLavender.id },
          ],
        },
        {
          sku: "DRY-LAV-LG",
          price: 44.99,
          stock: 25,
          barcode: "LB007002",
          warehouseLocation: "DRY-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeLarge.id },
            { attributeId: colorAttribute.id, valueId: colorLavender.id },
          ],
        },
      ],
    },
    {
      name: "Dried Rose & Eucalyptus Set",
      slug: "dried-rose-eucalyptus-set",
      description: "Eternal roses with eucalyptus — perfect for home or gift",
      categoryId: driedPreservedCategory.id,
      isNew: false,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      variants: [
        {
          sku: "DRY-ROSE-PINK",
          price: 34.99,
          stock: 30,
          barcode: "LB008001",
          warehouseLocation: "DRY-1",
          attributes: [
            { attributeId: sizeAttribute.id, valueId: sizeMedium.id },
            { attributeId: colorAttribute.id, valueId: colorPink.id },
          ],
        },
      ],
    },
  ];

  // Create products and variants
  const createdProducts: any[] = [];
  const createdVariants: any[] = [];

  for (const productData of products) {
    const product = await prisma.product.create({
      data: {
        name: productData.name,
        slug: productData.slug,
        description: productData.description,
        categoryId: productData.categoryId,
        isNew: productData.isNew,
        isFeatured: productData.isFeatured,
        isTrending: productData.isTrending,
        isBestSeller: productData.isBestSeller,
      },
    });

    createdProducts.push(product);

    for (const variantData of productData.variants) {
      const variant = await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: variantData.sku,
          price: variantData.price,
          stock: variantData.stock,
          lowStockThreshold: 10,
          barcode: variantData.barcode,
          warehouseLocation: variantData.warehouseLocation,
          images: [],
        },
      });

      // Create variant attributes
      for (const attr of variantData.attributes) {
        await prisma.productVariantAttribute.create({
          data: {
            variantId: variant.id,
            attributeId: attr.attributeId,
            valueId: attr.valueId,
          },
        });
      }

      createdVariants.push(variant);
    }
  }

  console.log("✅ Database seeded successfully!");
  console.log("\n📋 Created (Lilybloom — flower bouquet ecommerce):");
  console.log(`- Users: Superadmin, Admin, User`);
  console.log(
    `- Categories: ${bouquetsCategory.name}, ${freshFlowersCategory.name}, ${driedPreservedCategory.name}, ${occasionsCategory.name}, ${giftAddonsCategory.name}`
  );
  console.log(`- Attributes: Size, Color, Occasion`);
  console.log(`- Products: ${createdProducts.length} bouquet/flower products with variants`);
  console.log(`- Variants: ${createdVariants.length} variants with attributes`);
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
