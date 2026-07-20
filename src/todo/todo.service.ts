import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { FilterTodoDto } from './dto/filter-todo.dto';

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
  ) {}

  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const todo = this.todoRepository.create(createTodoDto);
    return this.todoRepository.save(todo);
  }

  async findAll(filter: FilterTodoDto): Promise<Todo[]> {
    if (filter.completed !== undefined) {
      const completed = filter.completed === 'true';
      return this.todoRepository.find({
        where: { completed },
        order: { createdAt: 'ASC' },
      });
    }
    return this.todoRepository.find({ order: { createdAt: 'ASC' } });
  }

  async findOne(id: number): Promise<Todo> {
    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      throw new NotFoundException(`Catatan dengan id ${id} tidak ditemukan`);
    }
    return todo;
  }

  async update(id: number, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const todo = await this.findOne(id);
    Object.assign(todo, updateTodoDto);
    return this.todoRepository.save(todo);
  }

  async remove(id: number): Promise<{ message: string }> {
    const todo = await this.findOne(id);
    await this.todoRepository.remove(todo);
    return { message: `Catatan dengan id ${id} berhasil dihapus` };
  }
}
