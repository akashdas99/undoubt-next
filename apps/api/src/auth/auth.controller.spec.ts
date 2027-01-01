import { ConfigService } from '@nestjs/config';
import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ACCESS_COOKIE } from '@workspace/constants';
import { vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { TokensService } from './tokens/tokens.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let auth: { loginAsGuest: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    auth = { loginAsGuest: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: TokensService, useValue: {} },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn(),
            getOrThrow: vi.fn(() => 'http://localhost:3000'),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('guest', () => {
    it('sets the access cookie for the guest session', async () => {
      auth.loginAsGuest.mockResolvedValue({ accessToken: 'guest-jwt' });
      const reply = { setCookie: vi.fn() };

      await controller.guest(
        { headers: { origin: 'http://localhost:3000' } } as never,
        reply as never,
      );

      expect(auth.loginAsGuest).toHaveBeenCalledOnce();
      expect(reply.setCookie).toHaveBeenCalledWith(
        ACCESS_COOKIE,
        'guest-jwt',
        expect.objectContaining({ httpOnly: true, path: '/' }),
      );
    });

    it('rejects a cross-site Origin without starting a guest session', async () => {
      const reply = { setCookie: vi.fn() };

      await expect(
        controller.guest(
          { headers: { origin: 'https://evil.example' } } as never,
          reply as never,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);

      expect(auth.loginAsGuest).not.toHaveBeenCalled();
      expect(reply.setCookie).not.toHaveBeenCalled();
    });

    it('rejects a request without an Origin header', async () => {
      const reply = { setCookie: vi.fn() };

      await expect(
        controller.guest({ headers: {} } as never, reply as never),
      ).rejects.toBeInstanceOf(ForbiddenException);

      expect(auth.loginAsGuest).not.toHaveBeenCalled();
    });
  });
});
