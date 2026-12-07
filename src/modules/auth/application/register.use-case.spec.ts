import type { User } from '../../users/domain/user.entity.js';
import type {
  PasswordHasherPort,
  TokenPort,
  AuthUserPort,
} from '../domain/auth.port.js';
import { RegisterUseCase } from './register.use-case.js';

describe('RegisterUseCase', () => {
  it('normalizes email, hashes password, creates warga user, and issues token', async () => {
    const createdUser: User = {
      id: 'user-1',
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      password: 'hashed-password',
      role: 'warga',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const createUserMock = vi.fn().mockResolvedValue(createdUser);
    const hashMock = vi.fn().mockResolvedValue('hashed-password');
    const issueAccessTokenMock = vi.fn().mockResolvedValue('jwt-token');

    const userPort: AuthUserPort = {
      createUser: createUserMock,
      findUserById: vi.fn(),
      findUserByEmail: vi.fn(),
    };
    const passwordHasher: PasswordHasherPort = {
      hash: hashMock,
      verify: vi.fn(),
    };
    const tokenPort: TokenPort = {
      issueAccessToken: issueAccessTokenMock,
    };

    const useCase = new RegisterUseCase(userPort, passwordHasher, tokenPort);

    const result = await useCase.execute({
      fullName: '  Budi Santoso  ',
      email: '  BUDI@Email.com ',
      password: 'Password123',
    });

    expect(hashMock).toHaveBeenCalledWith('Password123');
    expect(createUserMock).toHaveBeenCalledWith({
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      password: 'hashed-password',
      role: 'warga',
    });
    expect(issueAccessTokenMock).toHaveBeenCalledWith({
      userId: 'user-1',
      email: 'budi@email.com',
      role: 'warga',
    });
    expect(result).toEqual({
      fullName: 'Budi Santoso',
      email: 'budi@email.com',
      role: 'warga',
      accessToken: 'jwt-token',
    });
  });
});
