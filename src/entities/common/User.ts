import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { TenantUser } from './TenantUser';

@Entity({ schema: 'common' })
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    email!: string;

    @Column({ type: 'varchar', length: 255, select: false })
    password!: string;

    @Column({ type: 'boolean', default: false })
    isSuperAdmin!: boolean;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @OneToMany(() => TenantUser, (tenantUser) => tenantUser.user)
    tenantUsers!: TenantUser[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
