import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Store } from '../stores/entities/store.entity';
import { Rating } from '../ratings/entities/rating.entity';
import { UserRole } from '../common/enums/role.enum';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'store_rating_db',
  entities: [User, Store, Rating],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('Database connected');

  const userRepository = dataSource.getRepository(User);
  const storeRepository = dataSource.getRepository(Store);
  const ratingRepository = dataSource.getRepository(Rating);

  await ratingRepository.delete({});
  await userRepository.delete({});
  await storeRepository.delete({});

  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  const admin = await userRepository.save({
    name: 'System Administrator User',
    email: 'admin@example.com',
    password: hashedPassword,
    address: '123 Admin Street, Admin City',
    role: UserRole.ADMIN,
  });
  console.log('Admin user created:', admin.email);

  const stores = await storeRepository.save([
    {
      name: 'The Best Electronics Store',
      email: 'electronics@store.com',
      address: '100 Tech Avenue, Silicon Valley, CA 94025',
    },
    {
      name: 'Fresh Foods Grocery Market',
      email: 'grocery@store.com',
      address: '200 Market Street, Downtown, NY 10001',
    },
    {
      name: 'Fashion Forward Boutique',
      email: 'fashion@store.com',
      address: '300 Style Boulevard, Fashion District, LA 90015',
    },
  ]);
  console.log('Stores created:', stores.length);

  const storeOwners = await Promise.all(
    stores.map(async (store, index) => {
      const owner = await userRepository.save({
        name: `Store Owner Number ${index + 1} User`,
        email: `owner${index + 1}@store.com`,
        password: hashedPassword,
        address: store.address,
        role: UserRole.STORE_OWNER,
        storeId: store.id,
      });
      return owner;
    }),
  );
  console.log('Store owners created:', storeOwners.length);

  const normalUsers = await userRepository.save([
    {
      name: 'Regular Customer User One',
      email: 'user1@example.com',
      password: hashedPassword,
      address: '456 Customer Lane, Suburb, TX 75001',
      role: UserRole.NORMAL_USER,
    },
    {
      name: 'Regular Customer User Two',
      email: 'user2@example.com',
      password: hashedPassword,
      address: '789 Buyer Road, City Center, FL 33101',
      role: UserRole.NORMAL_USER,
    },
  ]);
  console.log('Normal users created:', normalUsers.length);

  const ratings = [];
  for (const user of normalUsers) {
    for (const store of stores) {
      ratings.push({
        userId: user.id,
        storeId: store.id,
        value: Math.floor(Math.random() * 5) + 1,
      });
    }
  }
  await ratingRepository.save(ratings);
  console.log('Ratings created:', ratings.length);

  console.log('\nSeed completed!');
  console.log('Admin: admin@example.com / Admin@123');
  console.log('Store Owner: owner1@store.com / Admin@123');
  console.log('Normal User: user1@example.com / Admin@123');

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
