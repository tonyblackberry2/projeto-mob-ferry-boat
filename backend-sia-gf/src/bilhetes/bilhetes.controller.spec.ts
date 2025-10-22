import { Test, TestingModule } from '@nestjs/testing';
import { BilhetesController } from './bilhetes.controller';

describe('BilhetesController', () => {
  let controller: BilhetesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BilhetesController],
    }).compile();

    controller = module.get<BilhetesController>(BilhetesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
