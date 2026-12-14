import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import type { CreateProgressDto } from '../dto/create-progress.dto';
import { ProgressEntry } from '../entities/progress-entry.entity';

@Injectable()
export class ProgressService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(ProgressEntry)
    private readonly progressRepository: Repository<ProgressEntry>,
  ) {}

  list(userId: number): Promise<ProgressEntry[]> {
    return this.progressRepository.find({
      where: { userId },
      order: { recordedAt: 'ASC' },
    });
  }

  async add(userId: number, dto: CreateProgressDto): Promise<ProgressEntry> {
    await this.usersService.updateProfile(userId, { weightKg: dto.weightKg });
    return this.progressRepository.save(
      this.progressRepository.create({ userId, ...dto }),
    );
  }
}
