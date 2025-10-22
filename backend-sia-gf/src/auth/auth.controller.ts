import { Controller, Post, Body, UnauthorizedException, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth') // Rota base: /api/auth
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login') // Rota final: POST /api/auth/login
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    
    return this.authService.login(user);
  }

  @Get('me') // Rota final: GET /api/auth/me
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: { user: { userId: string; email: string } }) {
    return {
      id: req.user.userId,
      email: req.user.email,
    };
  }
}