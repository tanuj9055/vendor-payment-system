import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from './entities/vendor.entity';
import { CreateVendorDto } from './dto/create-vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private readonly vendorRepository: Repository<Vendor>,
  ) {}

  // CREATE VENDOR
  async create(createVendorDto: CreateVendorDto): Promise<Vendor> {
    try {
      const vendor = this.vendorRepository.create(createVendorDto);
      return await this.vendorRepository.save(vendor);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException(
          'Vendor with same name or email already exists',
        );
      }
      throw error;
    }
  }

  // GET ALL VENDORS
  async findAll(): Promise<Vendor[]> {
    return this.vendorRepository.find();
  }

  // ✅ GET VENDOR SUMMARY (THIS WAS MISSING)
  async getVendorSummary(id: number) {
    const vendor = await this.vendorRepository.findOne({
      where: { id },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    const summary = await this.vendorRepository
      .createQueryBuilder('v')
      .leftJoin('purchase_orders', 'po', 'po.vendorId = v.id')
      .leftJoin(
        'payments',
        'p',
        'p.purchaseOrderId = po.id AND p.isVoid = false',
      )
      .select('v.id', 'vendorId')
      .addSelect('v.name', 'vendorName')
      .addSelect('COALESCE(SUM(po.totalAmount), 0)', 'totalPOAmount')
      .addSelect('COALESCE(SUM(p.amount), 0)', 'totalPaid')
      .addSelect(
        'COALESCE(SUM(po.totalAmount), 0) - COALESCE(SUM(p.amount), 0)',
        'outstanding',
      )
      .where('v.id = :id', { id })
      .groupBy('v.id')
      .getRawOne();

    return summary;
  }
}
