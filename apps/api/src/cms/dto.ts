import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class CreatePageDto {
  @IsString()
  slug: string;

  @IsString()
  title: string;

  @IsIn(['FR', 'EN', 'PT'])
  locale: 'FR' | 'EN' | 'PT';

  @IsObject()
  contentJson: Record<string, unknown>;
}

export class UpdatePageDto {
  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsIn(['FR', 'EN', 'PT'])
  locale?: 'FR' | 'EN' | 'PT';

  @IsOptional()
  @IsObject()
  contentJson?: Record<string, unknown>;
}

export class UpdateSettingDto {
  @IsObject()
  valueJson: Record<string, unknown>;
}
