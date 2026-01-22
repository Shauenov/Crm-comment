import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedsService implements OnModuleInit {
  private readonly logger = new Logger(SeedsService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async onModuleInit() {
    await this.seedUsers();
    await this.seedTasksAndComments();
  }

  private async seedUsers() {
    const userCount = await this.usersRepository.count();
    if (userCount > 0) {
      this.logger.log('Users already exist, skipping user seed.');
      return;
    }

    const salt = await bcrypt.genSalt();
    const adminPassword = await bcrypt.hash('admin123', salt);
    const authorPassword = await bcrypt.hash('author123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const users = [
      {
        id: '00000000-0000-0000-0000-000000000001',
        username: 'admin',
        password: adminPassword,
        role: 'admin',
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        username: 'author',
        password: authorPassword,
        role: 'author',
      },
      {
        id: '00000000-0000-0000-0000-000000000003',
        username: 'user',
        password: userPassword,
        role: 'user',
      },
    ];

    await this.usersRepository.save(users);
    this.logger.log('Successfully seeded users: admin, author, user.');
  }

  private async seedTasksAndComments() {
    const taskCount = await this.tasksRepository.count();
    if (taskCount > 0) {
      this.logger.log('Tasks already exist, skipping tasks seed.');
      return;
    }

    // Creating initial tasks for the 'user' (0...3)
    const tasks = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        user_id: '00000000-0000-0000-0000-000000000003',
        description: 'Complete the CRM module for task management',
        comment: 'Initial task description',
      },
      {
        id: '11111111-1111-1111-1111-111111111112',
        user_id: '00000000-0000-0000-0000-000000000003',
        description: 'Design the database schema for roles and permissions',
        comment: 'Database architecture',
      }
    ];

    await this.tasksRepository.save(tasks);
    this.logger.log('Successfully seeded tasks.');

    // Creating initial comments for the 'author' (0...2) or 'admin' (0...1)
    const comments = [
      {
        id: '22222222-2222-2222-2222-222222222221',
        task_id: '11111111-1111-1111-1111-111111111111',
        user_id: '00000000-0000-0000-0000-000000000002', // author
        text: 'This looks good, please proceed with the implementation.',
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        task_id: '11111111-1111-1111-1111-111111111111',
        user_id: '00000000-0000-0000-0000-000000000001', // admin
        text: 'Agreed. Make sure to follow the security best practices.',
      }
    ];

    await this.commentsRepository.save(comments);
    this.logger.log('Successfully seeded comments.');
  }
}
