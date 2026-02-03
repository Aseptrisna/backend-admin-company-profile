import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CareersService } from './careers.service';
import { CareersController } from './careers.controller';
import { Career, CareerSchema } from './schemas/career.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Career.name, schema: CareerSchema }])
  ],
  providers: [CareersService],
  controllers: [CareersController],
  exports: [CareersService]
})
export class CareersModule {}
