import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UserRepository extends Repository<User> {
  constructor(@InjectDataSource() dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  async findAll(): Promise<User[]> {
    return this.find();
  }

  async findOneById(id: string): Promise<User | null> {
    return this.findOne({ where: { id } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.findOne({ where: { username } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({ where: { email } });
  }

  async findByUsernameOrEmail(identifier: string): Promise<User | null> {
    // Try email first, then username
    const userByEmail = await this.findOne({ where: { email: identifier } });
    if (userByEmail) {
      return userByEmail;
    }
    return this.findOne({ where: { username: identifier } });
  }

  async createUser(userData: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<User> {
    const user = this.create(userData);
    return this.save(user);
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<void> {
    await this.update(id, updateData);
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await this.softDelete(id);
    return (result.affected ?? 0) > 0;
  }

  async restoreUser(id: string): Promise<boolean> {
    const result = await this.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async findOneByIdIncludingDeleted(id: string): Promise<User | null> {
    return this.findOne({
      where: { id },
      withDeleted: true,
    });
  }

  async findAllIncludingDeleted(): Promise<User[]> {
    return this.find({ withDeleted: true });
  }
}

