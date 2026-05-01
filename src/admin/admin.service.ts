import { Injectable } from '@nestjs/common';
import { QueryOrdersDto } from '../orders/dto/query-orders.dto';
import { OrdersService } from '../orders/orders.service';
import { ProductsService } from '../products/products.service';
import { UpdateOrderStatusDto } from '../orders/dto/update-order-status.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Order } from '../orders/entities/order.entity';
import { Between, Repository } from 'typeorm';
import { QueryProductsDto } from '../products/dto/query-products.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly productsService: ProductsService,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
  ) {}

  listAllOrders(query: QueryOrdersDto) {
    return this.ordersService.findAllOrders(query);
  }

  updateOrderStatus(orderId: number, dto: UpdateOrderStatusDto) {
    return this.ordersService.updateOrderStatus(orderId, dto);
  }

  async getInventory(query: QueryProductsDto) {
    return this.productsService.findAll(query, true);
  }

  updateInventory(productId: number, stockQuantity: number) {
    return this.productsService.updateStock(productId, stockQuantity);
  }

  async salesDaily(date: string) {
    const start = new Date(`${date}T00:00:00.000Z`);
    const end = new Date(`${date}T23:59:59.999Z`);

    const orders = await this.orderRepository.find({
      where: { createdAt: Between(start, end) },
    });
    const orderIds = orders.map((order) => order.id);
    const items = orderIds.length
      ? await this.orderItemRepository.find({
          where: orderIds.map((orderId) => ({ orderId })),
        })
      : [];

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0,
    );
    const totalSoldItems = items.reduce((sum, item) => sum + item.quantity, 0);

    const productTotals = new Map<number, number>();
    for (const item of items) {
      productTotals.set(
        item.productId,
        (productTotals.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const topSellingProducts = [...productTotals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([productId, quantity]) => ({ productId, quantity }));

    return { date, totalOrders, totalRevenue, totalSoldItems, topSellingProducts };
  }
}
