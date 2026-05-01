import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { NotificationStatus } from './enums/notification-status.enum';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async notifyOrderCreated(userId: number, orderId: number) {
    return this.notificationRepository.save(
      this.notificationRepository.create({
        userId,
        type: 'ORDER_CREATED',
        message: `Order #${orderId} has been created successfully`,
        status: NotificationStatus.SENT,
      }),
    );
  }
}
