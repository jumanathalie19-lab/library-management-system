import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

const contextFor = (user: unknown) =>
  ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  it('allows a route with no role requirement', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(contextFor({ role: 'PATRON' }))).toBe(true);
  });

  it('allows a librarian on a librarian route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['LIBRARIAN']);
    expect(guard.canActivate(contextFor({ role: 'LIBRARIAN' }))).toBe(true);
  });

  it('blocks a patron on a librarian route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['LIBRARIAN']);
    expect(guard.canActivate(contextFor({ role: 'PATRON' }))).toBe(false);
  });

  it('blocks a request with no user', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['LIBRARIAN']);
    expect(guard.canActivate(contextFor(undefined))).toBe(false);
  });
});
