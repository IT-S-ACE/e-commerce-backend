import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CheckoutDto } from './dto/checkout.dto';
import { PaymentsService } from '../payments/payments.service';
import { PaymentStatus } from './enums/payment-status.enum';
import { OrderStatus } from './enums/order-status.enum';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { InvoiceService } from '../payments/invoices/invoice.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UserRole } from '../user/enums/user-role.enum';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
    private readonly paymentsService: PaymentsService,
    private readonly invoiceService: InvoiceService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async checkout(userId: number, dto: CheckoutDto) {
    const cart = await this.cartService.getOrCreateActiveCart(userId);
    const cartView = await this.cartService.getCartView(userId);
    if (cartView.items.length === 0) {
      throw new ConflictException('Cannot checkout an empty cart');
    }

    for (const item of cartView.items) {
      const product = await this.productsService.findOne(item.productId);
      if (product.stockQuantity < item.quantity) {
        throw new ConflictException(`Insufficient stock for product ${item.productId}`);
      }
    }

    const payment = this.paymentsService.simulatePayment(
      userId,
      cartView.totalAmount,
      dto.simulatePaymentFailure ?? false,
    );
    if (payment.status === PaymentStatus.FAILED) {
      return { message: 'Payment failed', paymentStatus: PaymentStatus.FAILED };
    }

    const order = await this.orderRepository.save(
      this.orderRepository.create({
        userId,
        status: OrderStatus.PAID,
        paymentStatus: PaymentStatus.SUCCESS,
        totalAmount: cartView.totalAmount.toFixed(2),
      }),
    );

    for (const item of cartView.items) {
      const product = await this.productsService.findOne(item.productId);
      await this.orderItemRepository.save(
        this.orderItemRepository.create({
          orderId: order.id,
          productId: product.id,
          productNameSnapshot: product.name,
          unitPrice: Number(product.price).toFixed(2),
          quantity: item.quantity,
          totalPrice: (Number(product.price) * item.quantity).toFixed(2),
        }),
      );
      await this.productsService.updateStock(
        product.id,
        product.stockQuantity - item.quantity,
      );
    }

    await this.cartService.markCheckedOut(cart.id);
    await this.invoiceService.createInvoice(order.id, Number(order.totalAmount));
    await this.notificationsService.notifyOrderCreated(userId, order.id);

    return this.findOrderByIdForUser(order.id, userId, UserRole.USER);
  }

  async findOrdersForUser(userId: number, query: QueryOrdersDto) {
    return this.paginatedOrders({ userId }, query);
  }

  async findAllOrders(query: QueryOrdersDto) {
    const where = query.status ? { status: query.status } : {};
    return this.paginatedOrders(where, query);
  }

  async findOrderByIdForUser(orderId: number, userId: number, role: UserRole) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (role !== UserRole.ADMIN && order.userId !== userId) {
      throw new ForbiddenException('You cannot view another user order');
    }
    return order;
  }

  async updateOrderStatus(orderId: number, dto: UpdateOrderStatusDto) {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    order.status = dto.status;
    if (dto.status === OrderStatus.PAID) {
      order.paymentStatus = PaymentStatus.SUCCESS;
    }
    if (dto.status === OrderStatus.FAILED) {
      order.paymentStatus = PaymentStatus.FAILED;
    }
    return this.orderRepository.save(order);
  }

  private async paginatedOrders(where: Record<string, unknown>, query: QueryOrdersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [data, total] = await this.orderRepository.findAndCount({
      where,
      relations: ['items'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }
}
