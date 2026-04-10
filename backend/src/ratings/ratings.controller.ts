import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @Roles(UserRole.NORMAL_USER)
  create(@CurrentUser() user: User, @Body() createRatingDto: CreateRatingDto) {
    return this.ratingsService.create(user.id, createRatingDto);
  }

  @Patch(':id')
  @Roles(UserRole.NORMAL_USER)
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRatingDto: UpdateRatingDto,
  ) {
    return this.ratingsService.update(user.id, id, updateRatingDto);
  }

  @Post('submit')
  @Roles(UserRole.NORMAL_USER)
  submitOrUpdate(
    @CurrentUser() user: User,
    @Body() createRatingDto: CreateRatingDto,
  ) {
    return this.ratingsService.submitOrUpdateRating(
      user.id,
      createRatingDto.storeId,
      createRatingDto.value,
    );
  }
}
