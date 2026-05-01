import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../user/enums/user-role.enum';
import { Product } from '../products/entities/product.entity';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userRepository = app.get<Repository<User>>(getRepositoryToken(User));
  const productRepository = app.get<Repository<Product>>(
    getRepositoryToken(Product),
  );

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com';
  const userEmail = process.env.SEED_USER_EMAIL ?? 'user@example.com';
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD ?? 'DevPass123!';

  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  const adminExists = await userRepository.findOne({
    where: { email: adminEmail },
  });
  if (!adminExists) {
    await userRepository.save(
      userRepository.create({
        email: adminEmail,
        password: hashedPassword,
        role: UserRole.ADMIN,
      }),
    );
  }

  const userExists = await userRepository.findOne({
    where: { email: userEmail },
  });
  if (!userExists) {
    await userRepository.save(
      userRepository.create({
        email: userEmail,
        password: hashedPassword,
        role: UserRole.USER,
      }),
    );
  }

  const productsCount = await productRepository.count();
  if (productsCount === 0) {
    const products = [
      {
        name: 'Laptop',
        description: '14-inch laptop',
        price: '1500.00',
        stockQuantity: 10,
      },
      {
        name: 'Smartphone',
        description: '128GB smartphone',
        price: '799.00',
        stockQuantity: 25,
      },
      {
        name: 'Headphones',
        description: 'Noise-cancelling',
        price: '199.00',
        stockQuantity: 50,
      },
      {
        name: 'Keyboard',
        description: 'Mechanical keyboard',
        price: '120.00',
        stockQuantity: 35,
      },
      {
        name: 'Mouse',
        description: 'Wireless mouse',
        price: '45.00',
        stockQuantity: 40,
      },
      {
        name: 'Monitor',
        description: '27-inch monitor',
        price: '320.00',
        stockQuantity: 18,
      },
    ];
    await productRepository.save(
      products.map((product) =>
        productRepository.create({ ...product, isActive: true }),
      ),
    );
  }

  await app.close();
}

runSeed()
  .then(() => {
    console.log('Seed completed');
  })
  .catch((error) => {
    console.error('Seed failed', error);
    process.exit(1);
  });
