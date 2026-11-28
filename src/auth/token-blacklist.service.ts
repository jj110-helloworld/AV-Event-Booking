import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenBlacklistService {
  private readonly revoked = new Map<string, number>();

  revoke(token: string, exp: number) {
    this.cleanup();
    this.revoked.set(token, exp);
  }

  isRevoked(token: string): boolean {
    return this.revoked.has(token);
  }

  private cleanup() {
    const now = Math.floor(Date.now() / 1000);
    for (const [token, exp] of this.revoked) {
      if (exp <= now) {
        this.revoked.delete(token);
      }
    }
  }
}
