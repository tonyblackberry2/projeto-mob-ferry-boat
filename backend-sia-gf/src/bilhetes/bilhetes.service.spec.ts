import { Test, TestingModule } from '@nestjs/testing';
import { BilhetesService } from './bilhetes.service';

describe('BilhetesService', () => {
  let service: BilhetesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BilhetesService],
    }).compile();

    service = module.get<BilhetesService>(BilhetesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
