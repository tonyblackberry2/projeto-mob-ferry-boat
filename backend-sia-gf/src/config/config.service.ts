import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  // Fallbacks para facilitar dev local
  private readonly env = process.env;

  get nodeEnv(): string {
    return this.env.NODE_ENV || 'development';
  }

  get port(): number {
    return Number(this.env.PORT || 3000);
  }

  // Mongo
  get mongoUri(): string {
    const uri = this.env.MONGODB_URI || 'mongodb://localhost:27017/sia-gf';
    return uri;
  }

  // JWT
  get jwtSecret(): string {
    const secret = this.env.JWT_SECRET || 'sua-chave-secreta-super-segura-para-desenvolvimento';
    return secret;
  }

  get jwtExpiresIn(): string {
    return this.env.JWT_EXPIRES_IN || '1d';
  }

  // Twilio
  get twilioAccountSid(): string {
    return this.env.TWILIO_ACCOUNT_SID || '';
  }
  get twilioAuthToken(): string {
    return this.env.TWILIO_AUTH_TOKEN || '';
  }
  get twilioFromNumber(): string {
    return this.env.TWILIO_FROM_NUMBER || '';
  }

  // Firebase
  get firebaseProjectId(): string {
    return this.env.FIREBASE_PROJECT_ID || '';
  }
  get firebaseClientEmail(): string {
    return this.env.FIREBASE_CLIENT_EMAIL || '';
  }
  get firebasePrivateKey(): string {
    // Algumas plataformas salvam com \n escapado
    const key = this.env.FIREBASE_PRIVATE_KEY || '';
    return key.replace(/\\n/g, '\n');
  }
}


