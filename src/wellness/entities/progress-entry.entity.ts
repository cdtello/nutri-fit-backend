import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('progress_entries')
@Index(['userId', 'recordedAt'])
export class ProgressEntry {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'float' })
  weightKg!: number;

  @Column({ type: 'float', nullable: true })
  waistCm?: number;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  recordedAt!: Date;
}
