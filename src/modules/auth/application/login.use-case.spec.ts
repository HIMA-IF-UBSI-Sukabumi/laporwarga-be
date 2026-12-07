import type { User } from '../../users/domain/user.entity.js';
import { InvalidCredentialsError } from '../domain/auth.error.js';
import type {
  PasswordHasherPort,
  TokenPort,
  AuthUserPort,
} from '../domain/auth.port.js';
import { LoginUseCase } from './login.use-case.js';

describe('LoginUseCase', () => {
  const existingUser: User = {
    id: 'user-1',
    fullName: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'hashed-password',
    role: 'warga',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('returns session when credentials are valid', async () => {
    const verifyMock = vi.fn().mockResolvedValue(true);
    const issueAccessTokenMock = vi.fn().mockResolvedValue('jwt-token');

    const userPort: AuthUserPort = {
      createUser: vi.fn(),
      findUserById: vi.fn(),
      findUserByEmail: vi.fn().mockResolvedValue(existingUser),
    };
    const passwordHasher: PasswordHasherPort = {
      hash: vi.fn(),
      verify: verifyMock,
    };
    const tokenPort: TokenPort = {
      issueAccessToken: issueAccessTokenMock,
    };

    const useCase = new LoginUseCase(userPort, passwordHasher, tokenPort);

    const result = await useCase.execute({
      email: '  BUDI@Email.com ',
      password: 'Password123',
    });

    expect(verifyMock).toHaveBeenCalledWith('Password123', 'hashed-password');
    expect(result).toEqual({
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      role: 'warga',
      accessToken: 'jwt-token',
    });
  });

  it('runs verify with undefined hash and throws InvalidCredentialsError when user not found', async () => {
    const verifyMock = vi.fn().mockResolvedValue(false);

    const userPort: AuthUserPort = {
      createUser: vi.fn(),
      findUserById: vi.fn(),
      findUserByEmail: vi.fn().mockResolvedValue(undefined),
    };
    const passwordHasher: PasswordHasherPort = {
      hash: vi.fn(),
      verify: verifyMock,
    };
    const tokenPort: TokenPort = {
      issueAccessToken: vi.fn(),
    };

    const useCase = new LoginUseCase(userPort, passwordHasher, tokenPort);

    await expect(
      useCase.execute({ email: 'unknown@email.com', password: 'Password123' }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(verifyMock).toHaveBeenCalledWith('Password123', undefined);
  });
});
