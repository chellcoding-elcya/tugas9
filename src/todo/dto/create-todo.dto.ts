import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsIn,
  IsDateString,
  IsBoolean,
} from 'class-validator';

export class CreateTodoDto {
  @IsNotEmpty({ message: 'title tidak boleh kosong' })
  @IsString({ message: 'title harus berupa string' })
  @MaxLength(100, { message: 'title maksimal 100 karakter' })
  title: string;

  @IsOptional()
  @IsString({ message: 'description harus berupa string' })
  description?: string;

  @IsOptional()
  @IsBoolean({ message: 'completed harus berupa boolean' })
  completed?: boolean;

  @IsOptional()
  @IsIn(['low', 'medium', 'high'], {
    message: 'priority harus salah satu dari: low, medium, high',
  })
  priority?: string;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate harus berformat tanggal yang valid (YYYY-MM-DD)' })
  dueDate?: string;
}
