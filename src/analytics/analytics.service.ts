import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from '../vendors/entities/vendor.entity';
import { PurchaseOrder } from '../purchase-orders/entities/purchase-order.entity';
import { Payment } from '../payments/entities/payment.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepo: Repository<Vendor>,
  ) {}

  async vendorOutstanding() {
    return this.vendorRepo
      .createQueryBuilder('v')
      .leftJoin('purchase_orders', 'po', 'po.vendorId = v.id')
      .leftJoin(
        'payments',
        'p',
        'p.purchaseOrderId = po.id AND p.isVoid = false',
      )
      .select('v.id', 'vendorId')
      .addSelect('v.name', 'vendorName')
      .addSelect(
        'COALESCE(SUM(po.totalAmount),0) - COALESCE(SUM(p.amount),0)',
        'outstanding',
      )
      .groupBy('v.id')
      .getRawMany();
  }
}
