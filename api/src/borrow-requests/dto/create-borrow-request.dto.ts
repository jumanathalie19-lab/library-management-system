import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @IsInt({ each: true })
  bookIds: number[];
}
