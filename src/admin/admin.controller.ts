import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/enums/user-role.enum';
import { QueryOrdersDto } from '../orders/dto/query-orders.dto';
import { UpdateOrderStatusDto } from '../orders/dto/update-order-status.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { QueryProductsDto } from '../products/dto/query-products.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('orders')
  getAllOrders(@Query() query: QueryOrdersDto) {
    return this.adminService.listAllOrders(query);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.adminService.updateOrderStatus(id, dto);
  }

  @Get('inventory')
  getInventory(@Query() query: QueryProductsDto) {
    return this.adminService.getInventory(query);
  }

  @Patch('inventory/:productId')
  updateInventory(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateInventoryDto,
  ) {
    return this.adminService.updateInventory(productId, dto.stockQuantity);
  }

  @Get('reports/sales-daily')
  salesDaily(@Query('date') date: string) {
    return this.adminService.salesDaily(date);
  }
}
