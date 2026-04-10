import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../common/enums/role.enum';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    private usersService: UsersService,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
    const existingStore = await this.storesRepository.findOne({
      where: { email: createStoreDto.email },
    });
    if (existingStore) {
      throw new ConflictException('Store email already exists');
    }

    const store = this.storesRepository.create({
      name: createStoreDto.name,
      email: createStoreDto.email,
      address: createStoreDto.address,
    });
    const savedStore = await this.storesRepository.save(store);

    if (createStoreDto.ownerEmail && createStoreDto.ownerPassword && createStoreDto.ownerName) {
      const owner = await this.usersService.create({
        name: createStoreDto.ownerName,
        email: createStoreDto.ownerEmail,
        password: createStoreDto.ownerPassword,
        address: createStoreDto.address,
        role: UserRole.STORE_OWNER,
      });
      await this.usersService.assignStore(owner.id, savedStore.id);
    } else if (createStoreDto.ownerId) {
      await this.usersService.assignStore(createStoreDto.ownerId, savedStore.id);
    }

    return this.findOne(savedStore.id);
  }

  async findAll(paginationDto: PaginationDto, userId?: string) {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC', name, email, address } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.storesRepository
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating');

    if (name) {
      queryBuilder.andWhere('store.name ILIKE :name', { name: `%${name}%` });
    }
    if (email) {
      queryBuilder.andWhere('store.email ILIKE :email', { email: `%${email}%` });
    }
    if (address) {
      queryBuilder.andWhere('store.address ILIKE :address', { address: `%${address}%` });
    }

    const validSortFields = ['name', 'email', 'address', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder
      .orderBy(`store.${sortField}`, sortOrder)
      .skip(skip)
      .take(limit);

    const [stores, total] = await queryBuilder.getManyAndCount();

    const storesWithRatings = stores.map((store) => {
      const ratings = store.ratings || [];
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
          : 0;

      const userRating = userId
        ? ratings.find((r) => r.userId === userId)?.value || null
        : null;

      return {
        ...store,
        averageRating: Math.round(averageRating * 10) / 10,
        userRating,
        totalRatings: ratings.length,
      };
    });

    return {
      data: storesWithRatings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Store & { averageRating: number }> {
    const store = await this.storesRepository.findOne({
      where: { id },
      relations: ['ratings', 'owner'],
    });
    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const ratings = store.ratings || [];
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
        : 0;

    return {
      ...store,
      averageRating: Math.round(averageRating * 10) / 10,
    };
  }

  async findByOwnerId(ownerId: string): Promise<Store | null> {
    const user = await this.usersService.findOne(ownerId);
    if (!user.storeId) return null;

    return this.storesRepository.findOne({
      where: { id: user.storeId },
      relations: ['ratings', 'ratings.user'],
    });
  }

  async update(id: string, updateStoreDto: UpdateStoreDto): Promise<Store> {
    await this.findOne(id);
    await this.storesRepository.update(id, updateStoreDto);
    return this.findOne(id);
  }

  async getTotalCount(): Promise<number> {
    return this.storesRepository.count();
  }

  async getStoreRatingsWithUsers(storeId: string) {
    const store = await this.storesRepository.findOne({
      where: { id: storeId },
      relations: ['ratings', 'ratings.user'],
    });
    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const ratings = store.ratings || [];
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
        : 0;

    return {
      store: {
        id: store.id,
        name: store.name,
        averageRating: Math.round(averageRating * 10) / 10,
      },
      ratings: ratings.map((r) => ({
        id: r.id,
        value: r.value,
        createdAt: r.createdAt,
        user: {
          id: r.user.id,
          name: r.user.name,
          email: r.user.email,
        },
      })),
    };
  }
}
