import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { User } from '../entities/user.entity';
import { createDefaultTrainingProfile } from '../../wellness/training-defaults';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    await this.ensureEmailIsAvailable(createUserDto.email);
    const user = this.usersRepository.create({
      ...(createUserDto.role === 'User' ? createDefaultTrainingProfile() : {}),
      ...createUserDto,
    });
    return this.usersRepository.save(user);
  }

  async createAccount(data: {
    name: string;
    email: string;
    passwordHash: string;
    role?: User['role'];
  }): Promise<User> {
    await this.ensureEmailIsAvailable(data.email);
    const user = this.usersRepository.create({
      ...(data.role === undefined || data.role === 'User'
        ? createDefaultTrainingProfile()
        : {}),
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role ?? 'User',
      status: 'active',
    });
    return this.usersRepository.save(user);
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .andWhere('user.status = :status', { status: 'active' })
      .getOne();
  }

  findActiveById(id: number): Promise<User | null> {
    return this.usersRepository.findOneBy({ id, status: 'active' });
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.find({
      where: { status: 'active' },
      order: { joinedDate: 'DESC' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({
      id: Number(id),
      status: 'active',
    });
    if (!user) {
      throw new NotFoundException(`El usuario con el id: ${id} no existe`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      await this.ensureEmailIsAvailable(updateUserDto.email);
    }

    this.assignDefined(user, updateUserDto);
    await this.usersRepository.save(user);
    return this.findOne(id);
  }

  async updateProfile(
    id: number,
    data: Partial<
      Pick<
        User,
        | 'name'
        | 'phone'
        | 'location'
        | 'fitnessGoal'
        | 'activityLevel'
        | 'exerciseType'
        | 'exerciseIntensity'
        | 'exerciseMinutes'
        | 'exerciseDays'
        | 'cardioMachine'
        | 'customTrainingExerciseIds'
        | 'trainingPreferences'
        | 'age'
        | 'heightCm'
        | 'weightKg'
      >
    >,
  ): Promise<User> {
    const user = await this.findOne(String(id));
    this.assignDefined(user, data);
    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.status = 'inactive';
    await this.usersRepository.save(user);
  }

  private async ensureEmailIsAvailable(email: string): Promise<void> {
    const existingUser = await this.usersRepository.findOneBy({ email });
    if (existingUser) {
      throw new ConflictException(
        'Ya existe un usuario con este correo electrónico',
      );
    }
  }

  private assignDefined<T extends object>(target: T, changes: Partial<T>) {
    for (const [key, value] of Object.entries(changes)) {
      if (value !== undefined) {
        Object.assign(target, { [key]: value });
      }
    }
  }
}
