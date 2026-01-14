import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { CreateVendorDto } from './dto/create-vendor.dto';

@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  // CREATE VENDOR
  @Post()
  create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  // GET ALL VENDORS
  @Get()
  findAll() {
    return this.vendorsService.findAll();
  }

  // ✅ GET VENDOR SUMMARY
  @Get(':id')
  getVendorSummary(@Param('id') id: string) {
    return this.vendorsService.getVendorSummary(Number(id));
  }
}
