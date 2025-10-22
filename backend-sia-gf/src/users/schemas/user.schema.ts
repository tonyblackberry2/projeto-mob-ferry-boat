import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// Type for Mongoose document
export type UserDocument = User & Document;

// Schema para informações do veículo
@Schema({ _id: false })
export class VehicleInfo {
  @Prop({ required: true })
  model: string;

  @Prop({ required: true })
  color: string;

  @Prop({ required: true })
  driverName: string;

  @Prop({ required: true })
  licensePlate: string;
}

@Schema()
export class User {
  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  birthDate: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  vehicleInfo: VehicleInfo;

  @Prop()
  secretQuestion?: string;

  @Prop()
  secretAnswer?: string;
}

// Create Mongoose schema
export const UserSchema = SchemaFactory.createForClass(User);
