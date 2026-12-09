import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('progress_entries')
@Index(['userId', 'recordedAt'])
export class ProgressEntry {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column({ type: 'float' })
  weightKg!: number;

  @Column({ type: 'float', nullable: true })
  waistCm?: number;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn()
  recordedAt!: Date;
}
