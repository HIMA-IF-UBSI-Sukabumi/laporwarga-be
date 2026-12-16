import type { User } from '../domain/user.entity.js';
import { UserNotFoundError } from '../domain/user.error.js';
import type { UserPort } from '../domain/user.port.js';
import { DeleteUserUseCase } from './delete-user.use-case.js';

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

describe('DeleteUserUseCase', () => {
  const existingUser: User = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'hashed-password',
    role: 'warga',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('deletes user when found', async () => {
    const findUserByIdMock = vi.fn().mockResolvedValue(existingUser);
    const deleteUserMock = vi.fn().mockResolvedValue(undefined);
    const userPort = createMockUserPort({
      findUserById: findUserByIdMock,
      deleteUser: deleteUserMock,
    });

    const useCase = new DeleteUserUseCase(userPort);
    await useCase.execute('user-1');

    expect(findUserByIdMock).toHaveBeenCalledWith('user-1');
    expect(deleteUserMock).toHaveBeenCalledWith('user-1');
  });

  it('throws UserNotFoundError when user does not exist', async () => {
    const deleteUserMock = vi.fn();
    const userPort = createMockUserPort({
      findUserById: vi.fn().mockResolvedValue(undefined),
      deleteUser: deleteUserMock,
    });

    const useCase = new DeleteUserUseCase(userPort);

    await expect(useCase.execute('missing-id')).rejects.toThrow(
      UserNotFoundError,
    );
    expect(deleteUserMock).not.toHaveBeenCalled();
  });
});
