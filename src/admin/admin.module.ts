import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';

@Module({
  imports: [
    OrdersModule,
    ProductsModule,
    AuthModule,
    TypeOrmModule.forFeature([Order, OrderItem]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
