import { Injectable, ExecutionContext, Logger, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    this.logger.log(`JWT Guard - Checking authentication for ${request.url}`);
    this.logger.log(`Authorization header: ${request.headers.authorization ? 'Present' : 'Missing'}`);
    
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    this.logger.log(`JWT Guard - handleRequest called`);
    this.logger.log(`Error: ${err ? err.message : 'None'}`);
    this.logger.log(`User: ${user ? JSON.stringify(user) : 'None'}`);
    this.logger.log(`Info: ${info ? JSON.stringify(info) : 'None'}`);
    
    if (err || !user) {
      throw err || new UnauthorizedException('Authentication failed');
    }
    return user;
  }
}
