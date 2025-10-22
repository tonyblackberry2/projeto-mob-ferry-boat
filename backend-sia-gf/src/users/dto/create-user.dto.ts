import { IsEmail, IsNotEmpty, MinLength, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class VehicleInfoDto {
  @IsNotEmpty({ message: 'Vehicle model is required' })
  model: string;

  @IsNotEmpty({ message: 'Vehicle color is required' })
  color: string;

  @IsNotEmpty({ message: 'Driver name is required' })
  driverName: string;

  @IsNotEmpty({ message: 'License plate is required' })
  licensePlate: string;
}

export class CreateUserDto {
  @IsNotEmpty({ message: 'Full name is required' })
  fullName: string;

  @IsNotEmpty({ message: 'Birth date is required' })
  birthDate: string;

  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;

  @ValidateNested()
  @Type(() => VehicleInfoDto)
  @IsNotEmpty({ message: 'Vehicle information is required' })
  vehicleInfo: VehicleInfoDto;

  @IsOptional()
  secretQuestion?: string;

  @IsOptional()
  secretAnswer?: string;
}
