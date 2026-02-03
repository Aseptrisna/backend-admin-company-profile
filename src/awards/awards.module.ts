import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AwardsService } from './awards.service';
import { AwardsController } from './awards.controller';
import { Award, AwardSchema } from './schemas/award.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Award.name, schema: AwardSchema }])
  ],
  providers: [AwardsService],
  controllers: [AwardsController],
  exports: [AwardsService]
})
export class AwardsModule {}
