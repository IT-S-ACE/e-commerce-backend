import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { CartStatus } from './enums/cart-status.enum';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { ProductsService } from '../products/products.service';

export interface CartViewItem {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartView {
  id: number;
  userId: number;
  status: CartStatus;
  items: CartViewItem[];
  totalAmount: number;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getOrCreateActiveCart(userId: number) {
    let cart = await this.cartRepository.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      relations: ['items'],
    });
    if (!cart) {
      cart = await this.cartRepository.save(
        this.cartRepository.create({ userId, status: CartStatus.ACTIVE, items: [] }),
      );
      cart.items = [];
    }
    return cart;
  }

  async addItem(userId: number, dto: AddCartItemDto) {
    const cart = await this.getOrCreateActiveCart(userId);
    const product = await this.productsService.findOne(dto.productId);
    if (product.stockQuantity < dto.quantity) {
      throw new ConflictException('Insufficient stock');
    }

    const existing = await this.cartItemRepository.findOne({
      where: { cartId: cart.id, productId: dto.productId },
    });
    if (existing) {
      const nextQty = existing.quantity + dto.quantity;
      if (nextQty > product.stockQuantity) {
        throw new ConflictException('Insufficient stock');
      }
      existing.quantity = nextQty;
      existing.unitPriceSnapshot = product.price;
      await this.cartItemRepository.save(existing);
    } else {
      await this.cartItemRepository.save(
        this.cartItemRepository.create({
          cartId: cart.id,
          productId: dto.productId,
          quantity: dto.quantity,
          unitPriceSnapshot: product.price,
        }),
      );
    }
    return this.getCartView(userId);
  }

  async updateItem(userId: number, itemId: number, dto: UpdateCartItemDto) {
    const cart = await this.getOrCreateActiveCart(userId);
    const item = await this.cartItemRepository.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Cart item not found');
    }
    if (item.cartId !== cart.id) {
      throw new ForbiddenException('You cannot modify another user cart item');
    }
    const product = await this.productsService.findOne(item.productId);
    if (dto.quantity > product.stockQuantity) {
      throw new ConflictException('Insufficient stock');
    }
    item.quantity = dto.quantity;
    await this.cartItemRepository.save(item);
    return this.getCartView(userId);
  }

  async removeItem(userId: number, itemId: number) {
    const cart = await this.getOrCreateActiveCart(userId);
    const item = await this.cartItemRepository.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Cart item not found');
    }
    if (item.cartId !== cart.id) {
      throw new ForbiddenException('You cannot remove another user cart item');
    }
    await this.cartItemRepository.delete({ id: itemId });
    return this.getCartView(userId);
  }

  async clearCart(userId: number) {
    const cart = await this.getOrCreateActiveCart(userId);
    await this.cartItemRepository.delete({ cartId: cart.id });
    return this.getCartView(userId);
  }

  async markCheckedOut(cartId: number) {
    const cart = await this.cartRepository.findOne({ where: { id: cartId } });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }
    cart.status = CartStatus.CHECKED_OUT;
    await this.cartRepository.save(cart);
  }

  async getCartView(userId: number): Promise<CartView> {
    const cart = await this.getOrCreateActiveCart(userId);
    const items = await this.cartItemRepository.find({ where: { cartId: cart.id } });
    const normalized: CartViewItem[] = [];
    let totalAmount = 0;
    for (const item of items) {
      const product = await this.productsService.findOne(item.productId);
      const lineTotal = Number(product.price) * item.quantity;
      totalAmount += lineTotal;
      normalized.push({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: Number(product.price),
        lineTotal,
      });
    }
    return {
      id: cart.id,
      userId: cart.userId,
      status: cart.status,
      items: normalized,
      totalAmount,
    };
  }
}
