import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(createStoreDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto, @CurrentUser() user: User) {
    return this.storesService.findAll(paginationDto, user.id);
  }

  @Get('my-store')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_OWNER)
  getMyStore(@CurrentUser() user: User) {
    return this.storesService.findByOwnerId(user.id);
  }

  @Get('my-store/ratings')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_OWNER)
  async getMyStoreRatings(@CurrentUser() user: User) {
    const store = await this.storesService.findByOwnerId(user.id);
    if (!store) {
      return { store: null, ratings: [] };
    }
    return this.storesService.getStoreRatingsWithUsers(store.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.storesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStoreDto: UpdateStoreDto,
  ) {
    return this.storesService.update(id, updateStoreDto);
  }
}
