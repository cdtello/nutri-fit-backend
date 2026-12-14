import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { StartWorkoutSessionDto } from '../dto/start-workout-session.dto';
import {
  WorkoutSession,
  type WorkoutBlockStatus,
} from '../entities/workout-session.entity';

@Injectable()
export class WorkoutSessionService {
  constructor(
    @InjectRepository(WorkoutSession)
    private readonly workoutSessionRepository: Repository<WorkoutSession>,
  ) {}

  async start(userId: number, dto: StartWorkoutSessionDto) {
    const uniqueKeys = [...new Set(dto.blockKeys)];
    let session = await this.workoutSessionRepository.findOne({
      where: { userId, workoutDate: dto.date, planDay: dto.day },
    });

    if (!session) {
      const newSession = this.workoutSessionRepository.create({
        userId,
        workoutDate: dto.date,
        planDay: dto.day,
        status: 'in_progress',
        blocks: uniqueKeys.map((key) => ({ key, status: 'pending' as const })),
      });
      // React can request the same daily session twice while mounting. The
      // unique database index keeps this operation idempotent.
      await this.workoutSessionRepository
        .createQueryBuilder()
        .insert()
        .values(newSession)
        .orIgnore()
        .execute();
      session = await this.workoutSessionRepository.findOne({
        where: { userId, workoutDate: dto.date, planDay: dto.day },
      });
      if (!session) {
        throw new Error('No fue posible iniciar la sesión de entrenamiento');
      }
    } else if (session.status === 'in_progress') {
      const known = new Set(session.blocks.map((block) => block.key));
      const missing = uniqueKeys
        .filter((key) => !known.has(key))
        .map((key) => ({ key, status: 'pending' as const }));
      if (missing.length) {
        session.blocks = [...session.blocks, ...missing];
        session = await this.workoutSessionRepository.save(session);
      }
    }

    return this.present(session);
  }

  async updateBlock(
    userId: number,
    sessionId: number,
    blockKey: string,
    status: WorkoutBlockStatus,
  ) {
    const session = await this.requireSession(userId, sessionId);
    if (session.status === 'completed') {
      throw new BadRequestException('Este entrenamiento ya fue terminado');
    }
    const block = session.blocks.find((item) => item.key === blockKey);
    if (!block) throw new NotFoundException('Bloque no encontrado');

    block.status = status;
    block.updatedAt = new Date().toISOString();
    if (session.blocks.every((item) => item.status === 'done')) {
      session.status = 'completed';
      session.completedAt = new Date().toISOString();
    }
    return this.present(await this.workoutSessionRepository.save(session));
  }

  async finish(userId: number, sessionId: number) {
    const session = await this.requireSession(userId, sessionId);
    if (session.status === 'completed') return this.present(session);

    const now = new Date();
    session.blocks = session.blocks.map((block) =>
      block.status === 'pending'
        ? {
            ...block,
            status: 'canceled' as const,
            updatedAt: now.toISOString(),
          }
        : block,
    );
    session.status = 'completed';
    session.completedAt = now.toISOString();
    return this.present(await this.workoutSessionRepository.save(session));
  }

  async reset(userId: number, sessionId: number) {
    const session = await this.requireSession(userId, sessionId);
    session.status = 'in_progress';
    session.completedAt = null;
    session.blocks = session.blocks.map((block) => ({
      key: block.key,
      status: 'pending' as const,
    }));
    return this.present(await this.workoutSessionRepository.save(session));
  }

  private async requireSession(userId: number, sessionId: number) {
    const session = await this.workoutSessionRepository.findOne({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException('Entrenamiento no encontrado');
    return session;
  }

  private present(session: WorkoutSession) {
    const doneBlocks = session.blocks.filter(
      (block) => block.status === 'done',
    ).length;
    const canceledBlocks = session.blocks.filter(
      (block) => block.status === 'canceled',
    ).length;
    const totalBlocks = session.blocks.length;
    return {
      ...session,
      totalBlocks,
      doneBlocks,
      canceledBlocks,
      progressPercentage: totalBlocks
        ? Math.round((doneBlocks / totalBlocks) * 100)
        : 0,
    };
  }
}
