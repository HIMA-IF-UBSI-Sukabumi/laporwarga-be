import type { AuthUserPort } from '../domain/auth.port.js';
import type { User } from '../../users/domain/user.entity.js';
import { UserNotFoundError } from '../../users/domain/user.error.js';
import { GetProfileUseCase } from './get-profile.use-case.js';

describe('GetProfileUseCase', () => {
  const existingUser: User = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'hashed-password',
    role: 'warga',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('returns public profile when user exists', async () => {
    const findUserByIdMock = vi.fn().mockResolvedValue(existingUser);
    const userPort: AuthUserPort = {
      createUser: vi.fn(),
      findUserById: findUserByIdMock,
      findUserByEmail: vi.fn(),
    };

    const useCase = new GetProfileUseCase(userPort);
    const result = await useCase.execute('user-1');

    expect(findUserByIdMock).toHaveBeenCalledWith('user-1');
    expect(result).toEqual({
      id: 'user-1',
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      role: 'warga',
    });
  });

  it('throws UserNotFoundError when user does not exist', async () => {
    const userPort: AuthUserPort = {
      createUser: vi.fn(),
      findUserById: vi.fn().mockResolvedValue(undefined),
      findUserByEmail: vi.fn(),
    };

    const useCase = new GetProfileUseCase(userPort);

    await expect(useCase.execute('missing-id')).rejects.toThrow(
      UserNotFoundError,
    );
  });
});
