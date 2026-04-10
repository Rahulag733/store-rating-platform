import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class UpdateStoreDto {
  @IsString()
  @MinLength(20, { message: 'Name must be at least 20 characters long' })
  @MaxLength(60, { message: 'Name must not exceed 60 characters' })
  @IsOptional()
  name?: string;

  @IsString()
  @MaxLength(400, { message: 'Address must not exceed 400 characters' })
  @IsOptional()
  address?: string;
}
