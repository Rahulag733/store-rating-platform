import { IsString, MinLength, MaxLength, Matches, IsOptional } from 'class-validator';

export class UpdatePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(16, { message: 'Password must not exceed 16 characters' })
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/, {
    message: 'Password must contain at least one uppercase letter and one special character',
  })
  newPassword: string;
}

export class UpdateUserDto {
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
