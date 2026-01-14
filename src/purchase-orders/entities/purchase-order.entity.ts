import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { Vendor } from '../../vendors/entities/vendor.entity';
import { Payment } from '../../payments/entities/payment.entity';

export enum POStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  FULLY_PAID = 'FULLY_PAID',
}

@Entity('purchase_orders')
export class PurchaseOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  poNumber: string;

  @ManyToOne(() => Vendor, { eager: true })
  vendor: Vendor;

  @Column()
  poDate: Date;

  @Column()
  dueDate: Date;

  @Column('decimal')
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: POStatus,
    default: POStatus.DRAFT,
  })
  status: POStatus;

  // 🔥 REQUIRED FOR payments.service.ts
  @OneToMany(() => Payment, (payment) => payment.purchaseOrder)
  payments: Payment[];

  @CreateDateColumn()
  createdAt: Date;
}
