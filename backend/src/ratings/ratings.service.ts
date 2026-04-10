import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async create(userId: string, createRatingDto: CreateRatingDto): Promise<Rating> {
    const rating = this.ratingsRepository.create({
      userId,
      storeId: createRatingDto.storeId,
      value: createRatingDto.value,
    });
    return this.ratingsRepository.save(rating);
  }

  async update(
    userId: string,
    ratingId: string,
    updateRatingDto: UpdateRatingDto,
  ): Promise<Rating> {
    const rating = await this.ratingsRepository.findOne({
      where: { id: ratingId },
    });
    if (!rating) {
      throw new NotFoundException('Rating not found');
    }
    if (rating.userId !== userId) {
      throw new ForbiddenException('You can only update your own ratings');
    }
    rating.value = updateRatingDto.value;
    return this.ratingsRepository.save(rating);
  }

  async getTotalCount(): Promise<number> {
    return this.ratingsRepository.count();
  }

  async submitOrUpdateRating(
    userId: string,
    storeId: string,
    value: number,
  ): Promise<Rating> {
    let rating = await this.ratingsRepository.findOne({
      where: { userId, storeId },
    });
    if (rating) {
      rating.value = value;
    } else {
      rating = this.ratingsRepository.create({ userId, storeId, value });
    }
    return this.ratingsRepository.save(rating);
  }
}
