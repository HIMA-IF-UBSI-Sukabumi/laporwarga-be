import type { User } from '../domain/user.entity.js';
import { UserNotFoundError } from '../domain/user.error.js';
import type { UserPort } from '../domain/user.port.js';
import { FindUserUseCase } from './find-user.use-case.js';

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

describe('FindUserUseCase', () => {
  const existingUser: User = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'hashed-password',
    role: 'warga',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const publicUser = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    role: 'warga',
  };

  it('returns paginated public users in all()', async () => {
    const meta = { total: 1, page: 1, limit: 10, totalPages: 1 };
    const findAllMock = vi.fn().mockResolvedValue({ data: [existingUser], meta });
    const userPort = createMockUserPort({
      findAll: findAllMock,
    });

    const useCase = new FindUserUseCase(userPort);
    const result = await useCase.all({ page: 1, limit: 10 });

    expect(findAllMock).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(result).toEqual({ data: [publicUser], meta });
  });

  it('returns public user by id when found', async () => {
    const findUserByIdMock = vi.fn().mockResolvedValue(existingUser);
    const userPort = createMockUserPort({
      findUserById: findUserByIdMock,
    });

    const useCase = new FindUserUseCase(userPort);
    const result = await useCase.byId('user-1');

    expect(findUserByIdMock).toHaveBeenCalledWith('user-1');
    expect(result).toEqual(publicUser);
  });

  it('throws UserNotFoundError when id is not found', async () => {
    const userPort = createMockUserPort({
      findUserById: vi.fn().mockResolvedValue(undefined),
    });

    const useCase = new FindUserUseCase(userPort);

    await expect(useCase.byId('missing-id')).rejects.toThrow(UserNotFoundError);
  });

  it('returns public user by email when found', async () => {
    const findUserByEmailMock = vi.fn().mockResolvedValue(existingUser);
    const userPort = createMockUserPort({
      findUserByEmail: findUserByEmailMock,
    });

    const useCase = new FindUserUseCase(userPort);
    const result = await useCase.byEmail('budi@email.com');

    expect(findUserByEmailMock).toHaveBeenCalledWith('budi@email.com');
    expect(result).toEqual(publicUser);
  });

  it('throws UserNotFoundError when email is not found', async () => {
    const userPort = createMockUserPort({
      findUserByEmail: vi.fn().mockResolvedValue(undefined),
    });

    const useCase = new FindUserUseCase(userPort);

    await expect(useCase.byEmail('missing@email.com')).rejects.toThrow(
      UserNotFoundError,
    );
  });

  it('forwards search query in all()', async () => {
    const meta = { total: 1, page: 1, limit: 10, totalPages: 1 };
    const findAllMock = vi.fn().mockResolvedValue({ data: [existingUser], meta });
    const userPort = createMockUserPort({
      findAll: findAllMock,
    });

    const useCase = new FindUserUseCase(userPort);
    const result = await useCase.all({ page: 1, limit: 10, search: 'Budi' });

    expect(findAllMock).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      search: 'Budi',
    });
    expect(result).toEqual({ data: [publicUser], meta });
  });

  it('returns matching public users in byFullName()', async () => {
    const findUserByFullNameMock = vi.fn().mockResolvedValue([existingUser]);
    const userPort = createMockUserPort({
      findUserByFullName: findUserByFullNameMock,
    });

    const useCase = new FindUserUseCase(userPort);
    const result = await useCase.byFullName('Budi');

    expect(findUserByFullNameMock).toHaveBeenCalledWith('Budi');
    expect(result).toEqual([publicUser]);
  });
});
