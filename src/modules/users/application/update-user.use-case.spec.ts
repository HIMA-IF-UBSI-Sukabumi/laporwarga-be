import type { User } from '../domain/user.entity.js';
import { UserNotFoundError } from '../domain/user.error.js';
import type { UserPasswordHasherPort, UserPort } from '../domain/user.port.js';
import { UpdateUserUseCase } from './update-user.use-case.js';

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

describe('UpdateUserUseCase', () => {
  const existingUser: User = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'old-hashed-password',
    role: 'warga',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('hashes password and returns PublicUser when password is provided', async () => {
    const updatedUser: User = {
      ...existingUser,
      fullName: 'Budi Updated',
      password: 'new-hashed-password',
    };
    const updateUserMock = vi.fn().mockResolvedValue(updatedUser);
    const hashMock = vi.fn().mockResolvedValue('new-hashed-password');

    const userPort = createMockUserPort({
      findUserById: vi.fn().mockResolvedValue(existingUser),
      updateUser: updateUserMock,
    });
    const passwordHasher: UserPasswordHasherPort = { hash: hashMock };

    const useCase = new UpdateUserUseCase(userPort, passwordHasher);
    const result = await useCase.execute('user-1', {
      fullName: 'Budi Updated',
      password: 'NewPassword123',
    });

    expect(hashMock).toHaveBeenCalledWith('NewPassword123');
    expect(updateUserMock).toHaveBeenCalledWith('user-1', {
      fullName: 'Budi Updated',
      password: 'new-hashed-password',
    });
    expect(result).toEqual({
      id: 'user-1',
      fullName: 'Budi Updated',
      email: 'budi@email.com',
      role: 'warga',
    });
  });

  it('skips password hashing when password is not provided', async () => {
    const updatedUser: User = {
      ...existingUser,
      fullName: 'Budi Updated',
    };
    const updateUserMock = vi.fn().mockResolvedValue(updatedUser);
    const hashMock = vi.fn();

    const userPort = createMockUserPort({
      findUserById: vi.fn().mockResolvedValue(existingUser),
      updateUser: updateUserMock,
    });
    const passwordHasher: UserPasswordHasherPort = { hash: hashMock };

    const useCase = new UpdateUserUseCase(userPort, passwordHasher);
    const result = await useCase.execute('user-1', {
      fullName: 'Budi Updated',
    });

    expect(hashMock).not.toHaveBeenCalled();
    expect(updateUserMock).toHaveBeenCalledWith('user-1', {
      fullName: 'Budi Updated',
    });
    expect(result).toEqual({
      id: 'user-1',
      fullName: 'Budi Updated',
      email: 'budi@email.com',
      role: 'warga',
    });
  });

  it('throws UserNotFoundError when user does not exist', async () => {
    const hashMock = vi.fn();
    const userPort = createMockUserPort({
      findUserById: vi.fn().mockResolvedValue(undefined),
    });
    const passwordHasher: UserPasswordHasherPort = { hash: hashMock };

    const useCase = new UpdateUserUseCase(userPort, passwordHasher);

    await expect(
      useCase.execute('missing-id', { fullName: 'Budi Updated' }),
    ).rejects.toThrow(UserNotFoundError);
    expect(hashMock).not.toHaveBeenCalled();
  });
});
