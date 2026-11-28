import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UpdateIssuedTicketDto } from './dto/update-issued-ticket.dto';
import { IssuedTicketsService } from './issued-tickets.service';

@Controller('issued-tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.Admin)
export class IssuedTicketsController {
  constructor(private readonly issuedTicketsService: IssuedTicketsService) {}

  @Get(':code')
  verify(@Param('code') code: string) {
    return this.issuedTicketsService.verify(code);
  }

  @Patch(':code')
  updateStatus(@Param('code') code: string, @Body() dto: UpdateIssuedTicketDto) {
    return this.issuedTicketsService.updateStatus(code, dto);
  }
}
