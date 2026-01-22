import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Task } from '@/tasks/entities/task.entity';
import { Comment } from '@/comments/entities/comment.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ nullable: true })
  password: string;

  @Column()
  role: string; // 'admin' | 'author' | 'user'

  @Column({ nullable: true, select: false })
  refreshToken: string;

  @Column({ nullable: true })
  task_id: string; // Per requirement, but likely relation handled via JoinColumn in real app. Kept as simple column for compliance.

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Task, (task) => task.user)
  tasks: Task[];

  @OneToMany(() => Comment, (comment) => comment.user)
  comments: Comment[];
}
