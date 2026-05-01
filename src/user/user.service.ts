import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { sanitizeUser } from './utils/sanitize-user.util';
import { SanitizedUser } from './interfaces/user.interface';
import { UserRole } from './enums/user-role.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Creates a new user. Checks for duplicate email before insert.
   * Returns sanitized user (no password) - security best practice.
   */
  async create(createUserDto: CreateUserDto): Promise<SanitizedUser> {
    const existingUser = await this.findByEmailOrNull(createUserDto.email);
    if (existingUser) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      role: createUserDto.role ?? UserRole.USER,
    });

    const savedUser = await this.userRepository.save(user);
    return sanitizeUser(savedUser);
  }

  /**
   * Finds user by ID. Throws if not found.
   * Use for authenticated routes where user must exist.
   */
  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  /**
   * Finds user by email. Throws if not found.
   * Use when you need the user and 404 is appropriate.
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return user;
  }

  /**
   * Finds user by email. Returns null if not found.
   * Use in AuthService for login validation - we don't want to leak
   * "user exists" vs "wrong password" (return same error for both).
   */
  async findByEmailOrNull(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  /**
   * Updates user. Only updates provided fields.
   * Password is hashed if provided.
   */
  async update(id: number, updateUserDto: UpdateUserDto): Promise<void> {
    await this.findById(id); // Ensure user exists

    const updateData: Partial<User> = {};
    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    if (updateUserDto.profile !== undefined) {
      updateData.profile = updateUserDto.profile;
    }

    if (Object.keys(updateData).length > 0) {
      await this.userRepository.update(id, updateData);
    }
  }

  /**
   * Soft delete alternative: consider soft delete for audit trail.
   * Hard delete as implemented for now.
   */
  async remove(id: number): Promise<void> {
    await this.findById(id);
    await this.userRepository.delete(id);
  }
}
