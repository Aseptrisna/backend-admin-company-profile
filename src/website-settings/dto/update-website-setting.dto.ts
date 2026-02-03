import { PartialType } from '@nestjs/swagger';
import { CreateWebsiteSettingDto } from './create-website-setting.dto';

export class UpdateWebsiteSettingDto extends PartialType(CreateWebsiteSettingDto) {}
