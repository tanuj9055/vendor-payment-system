import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { PurchaseOrder, POStatus } from '../purchase-orders/entities/purchase-order.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
    @InjectRepository(PurchaseOrder)
    private poRepo: Repository<PurchaseOrder>,
  ) {}

  async create(dto: CreatePaymentDto) {
    const po = await this.poRepo.findOne({
      where: { id: dto.purchaseOrderId },
      relations: ['payments'],
    });

    if (!po) {
      throw new BadRequestException('Purchase order not found');
    }

    const paidSoFar = po.payments?.reduce(
      (sum, p) => sum + Number(p.amount),
      0,
    ) || 0;

    if (paidSoFar + dto.amount > po.totalAmount) {
      throw new BadRequestException('Payment exceeds outstanding amount');
    }

    await this.paymentRepo.save({
      purchaseOrder: po,
      amount: dto.amount,
      method: dto.method,
    });

    const newTotalPaid = paidSoFar + dto.amount;

    po.status =
      newTotalPaid === po.totalAmount
        ? POStatus.FULLY_PAID
        : POStatus.PARTIALLY_PAID;

    await this.poRepo.save(po);

    return { message: 'Payment recorded successfully', poStatus: po.status };
  }
}
