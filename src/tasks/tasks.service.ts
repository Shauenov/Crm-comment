import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: any) {
    if (user.role !== 'user' && user.role !== 'admin') {
        throw new ForbiddenException('Only users with role "user" or "admin" can create tasks');
    }
    const task = this.tasksRepository.create({
        ...createTaskDto,
        user_id: user.userId,
    });
    return this.tasksRepository.save(task);
  }

  findAll() {
    return this.tasksRepository.find({
        order: { created_at: 'DESC' },
        relations: ['comments']
    });
  }

  async findOne(id: string) {
    const task = await this.tasksRepository.findOne({ where: { id }, relations: ['comments'] });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto, user: any) {
    const task = await this.findOne(id);
    if (task.user_id !== user.userId && user.role !== 'admin') {
        throw new ForbiddenException('You can only edit your own tasks');
    }
    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  async remove(id: string, user: any) {
    const task = await this.findOne(id);
    if (task.user_id !== user.userId && user.role !== 'admin') {
        throw new ForbiddenException('You can only delete your own tasks');
    }
    return this.tasksRepository.remove(task);
  }
}
