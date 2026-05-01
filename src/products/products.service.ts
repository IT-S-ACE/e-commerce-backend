import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { QueryProductsDto } from './dto/query-products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const product = this.productRepository.create({
      ...createProductDto,
      price: createProductDto.price.toFixed(2),
      description: createProductDto.description ?? '',
      isActive: createProductDto.isActive ?? true,
    });
    return this.productRepository.save(product);
  }

  async findAll(query: QueryProductsDto, includeInactive = false) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.productRepository.createQueryBuilder('product');
    if (!includeInactive) {
      qb.andWhere('product.isActive = :isActive', { isActive: true });
    }
    if (query.search) {
      qb.andWhere('LOWER(product.name) LIKE :search', {
        search: `%${query.search.toLowerCase()}%`,
      });
    }
    if (query.minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice: query.minPrice });
    }
    if (query.maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice: query.maxPrice });
    }

    qb.orderBy('product.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      data: items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }

  async findOne(id: number, includeInactive = false) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product || (!includeInactive && !product.isActive)) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id, true);
    const nextData: Partial<Product> = {
      ...updateProductDto,
      price:
        updateProductDto.price !== undefined
          ? updateProductDto.price.toFixed(2)
          : undefined,
    };
    Object.assign(product, nextData);
    return this.productRepository.save(product);
  }

  async remove(id: number) {
    const product = await this.findOne(id, true);
    product.isActive = false;
    return this.productRepository.save(product);
  }

  async updateStock(productId: number, stockQuantity: number) {
    const product = await this.findOne(productId, true);
    product.stockQuantity = stockQuantity;
    return this.productRepository.save(product);
  }
}
