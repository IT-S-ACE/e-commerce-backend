import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) {}

  async createInvoice(orderId: number, totalAmount: number) {
    return this.invoiceRepository.save(
      this.invoiceRepository.create({
        orderId,
        totalAmount: totalAmount.toFixed(2),
        invoiceNumber: `INV-${orderId}-${Date.now()}`,
      }),
    );
  }

  async findByOrderId(orderId: number) {
    return this.invoiceRepository.findOne({ where: { orderId } });
  }
}
