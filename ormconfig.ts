import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Vendor } from './src/vendors/entities/vendor.entity';
import { PurchaseOrder } from './src/purchase-orders/entities/purchase-order.entity';
import { Payment } from './src/payments/entities/payment.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: String(process.env.DB_PASSWORD),
  database: process.env.DB_NAME,
  entities: [Vendor, PurchaseOrder, Payment], 
  migrations: ['src/migrations/*.ts'],
});
