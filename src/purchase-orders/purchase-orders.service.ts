import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PurchaseOrder, POStatus } from './entities/purchase-order.entity';
import { Vendor, VendorStatus } from '../vendors/entities/vendor.entity';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';

@Injectable()
export class PurchaseOrdersService {
  constructor(
    @InjectRepository(PurchaseOrder)
    private poRepo: Repository<PurchaseOrder>,
    @InjectRepository(Vendor)
    private vendorRepo: Repository<Vendor>,
  ) {}

  async create(dto: CreatePurchaseOrderDto) {
    const vendor = await this.vendorRepo.findOneBy({ id: dto.vendorId });
    if (!vendor || vendor.status === VendorStatus.INACTIVE) {
      throw new BadRequestException('Invalid or inactive vendor');
    }

    const total = dto.items.reduce(
      (sum, i) => sum + i.quantity * i.unitPrice,
      0,
    );

    const today = new Date();
    const poNumber = `PO-${today.toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(Math.random()*1000)}`;

    const dueDate = new Date(dto.poDate);
    dueDate.setDate(dueDate.getDate() + vendor.paymentTerms);

    return this.poRepo.save({
      poNumber,
      vendor,
      poDate: new Date(dto.poDate),
      dueDate,
      totalAmount: total,
      status: POStatus.APPROVED,
    });
  }
}
