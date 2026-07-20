import { IsOptional, IsBooleanString } from 'class-validator';

export class FilterTodoDto {
  @IsOptional()
  @IsBooleanString({ message: 'completed harus bernilai true atau false' })
  completed?: string;
}
