import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ThemesService } from './themes.service';
import { ThemesController } from './themes.controller';
import { Theme, ThemeSchema } from './schemas/theme.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Theme.name, schema: ThemeSchema }])
  ],
  providers: [ThemesService],
  controllers: [ThemesController],
  exports: [ThemesService]
})
export class ThemesModule {}
