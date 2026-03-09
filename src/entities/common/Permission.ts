import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
} from 'typeorm';
import { RolePermission } from './RolePermission';

@Entity({ schema: 'common' })
export class Permission {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 100 })
    action!: string; // e.g., 'create', 'read', 'update', 'delete'

    @Column({ type: 'varchar', length: 100 })
    resource!: string; // e.g., 'products', 'orders', 'customers'

    @Column({ type: 'varchar', length: 255, nullable: true })
    description!: string | null;

    @OneToMany(() => RolePermission, (rp) => rp.permission)
    rolePermissions!: RolePermission[];

    @CreateDateColumn()
    createdAt!: Date;
}
