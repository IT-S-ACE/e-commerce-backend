import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/enums/user-role.enum';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CheckoutDto } from './dto/checkout.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { InvoiceService } from '../payments/invoices/invoice.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly invoiceService: InvoiceService,
  ) {}

  @Roles(UserRole.USER)
  @Get()
  getMyOrders(
    @CurrentUser('userId') userId: number,
    @Query() query: QueryOrdersDto,
  ) {
    return this.ordersService.findOrdersForUser(userId, query);
  }

  @Roles(UserRole.USER, UserRole.ADMIN)
  @Get(':id')
  getOrderById(
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ordersService.findOrderByIdForUser(id, userId, role);
  }

  @Roles(UserRole.USER, UserRole.ADMIN)
  @Get(':id/invoice')
  async getInvoiceByOrderId(
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.ordersService.findOrderByIdForUser(id, userId, role);
    return this.invoiceService.findByOrderId(id);
  }
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.USER)
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  checkout(
    @CurrentUser('userId') userId: number,
    @Body() dto: CheckoutDto,
  ) {
    return this.ordersService.checkout(userId, dto);
  }
}
