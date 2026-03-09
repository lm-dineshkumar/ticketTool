import {
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    Unique,
} from 'typeorm';
import { Role } from './Role';
import { Permission } from './Permission';

@Entity({ schema: 'common' })
@Unique(['role', 'permission'])
export class RolePermission {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ManyToOne(() => Role, (role) => role.rolePermissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'roleId' })
    role!: Role;

    @ManyToOne(() => Permission, (permission) => permission.rolePermissions, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'permissionId' })
    permission!: Permission;

    @CreateDateColumn()
    createdAt!: Date;
}
