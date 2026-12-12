import { IsString, Matches } from 'class-validator';

export class CreateGenreDto {
  @IsString() name: string;

  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters, numbers and hyphens',
  })
  slug: string;
}
