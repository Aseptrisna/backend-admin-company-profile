import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WebsiteSettingsService } from './website-settings.service';
import { WebsiteSettingsController } from './website-settings.controller';
import { WebsiteSetting, WebsiteSettingSchema } from './schemas/website-setting.schema';
import { FileUploadModule } from '../file-upload/file-upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: WebsiteSetting.name, schema: WebsiteSettingSchema }]),
    FileUploadModule
  ],
  providers: [WebsiteSettingsService],
  controllers: [WebsiteSettingsController],
  exports: [WebsiteSettingsService]
})
export class WebsiteSettingsModule {}
