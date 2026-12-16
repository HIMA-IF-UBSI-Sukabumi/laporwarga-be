import type { User } from '../domain/user.entity.js';
import type { UserPasswordHasherPort, UserPort } from '../domain/user.port.js';
import { CreateUserUseCase } from './create-user.use-case.js';

function createMockUserPort(overrides: Partial<UserPort> = {}): UserPort {
  return {
    createUser: vi.fn(),
    updateUser: vi.fn(),
    findAll: vi.fn(),
    findUserById: vi.fn(),
    findUserByEmail: vi.fn(),
    findUserByFullName: vi.fn(),
    deleteUser: vi.fn(),
    ...overrides,
  };
}

describe('CreateUserUseCase', () => {
  it('normalizes email, trims fullName, hashes password, and returns PublicUser', async () => {
    const createdUser: User = {
      id: 'user-1',
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      password: 'hashed-password',
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const createUserMock = vi.fn().mockResolvedValue(createdUser);
    const hashMock = vi.fn().mockResolvedValue('hashed-password');

    const userPort = createMockUserPort({ createUser: createUserMock });
    const passwordHasher: UserPasswordHasherPort = { hash: hashMock };

    const useCase = new CreateUserUseCase(userPort, passwordHasher);
    const result = await useCase.execute({
      fullName: '  Budi Santoso  ',
      email: '  BUDI@Email.com ',
      password: 'Password123',
      role: 'admin',
    });

    expect(hashMock).toHaveBeenCalledWith('Password123');
    expect(createUserMock).toHaveBeenCalledWith({
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      password: 'hashed-password',
      role: 'admin',
    });
    expect(result).toEqual({
      id: 'user-1',
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      role: 'admin',
    });
  });
});
