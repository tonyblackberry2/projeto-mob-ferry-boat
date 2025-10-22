import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // Cria um novo usuário com senha criptografada
  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    // Criptografa a senha
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword, // substitui password pelo hash
    });

    return user.save();
  }

  // Retorna todos os usuários
  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find().exec();
  }

  // Método para o seeding (aceita um objeto parcial, sem hashing aqui)
  async createInitialUser(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);
    return user.save();
  }

  // Opcional: busca usuário por email
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  // Busca usuário por ID
  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }
}
