import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Comment } from './entities/comment.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async create(createCommentDto: CreateCommentDto, user: any) {
    if (user.role !== 'author' && user.role !== 'admin') {
        throw new ForbiddenException('Only users with role "author" or "admin" can create comments');
    }
    const comment = this.commentsRepository.create({
        ...createCommentDto,
        user_id: user.userId,
    });
    return this.commentsRepository.save(comment);
  }

  findAll(taskId?: string) {
    const where = taskId ? { task_id: taskId } : {};
    return this.commentsRepository.find({
        where,
        order: { created_at: 'DESC' }
    });
  }

  async findOne(id: string) {
    const comment = await this.commentsRepository.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }

  async update(id: string, updateCommentDto: UpdateCommentDto, user: any) {
    const comment = await this.findOne(id);
    if (comment.user_id !== user.userId && user.role !== 'admin') {
        throw new ForbiddenException('You can only edit your own comments');
    }
    Object.assign(comment, updateCommentDto);
    return this.commentsRepository.save(comment);
  }

  async remove(id: string, user: any) {
    const comment = await this.findOne(id);
    if (comment.user_id !== user.userId && user.role !== 'admin') {
        throw new ForbiddenException('You can only delete your own comments');
    }
    return this.commentsRepository.remove(comment);
  }
}
