import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class BusinessHours {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'varchar', length: 100, default: 'Asia/Kolkata' })
    timezone!: string;

    /**
     * Schedule stored as JSON:
     * {
     *   "monday":    { "enabled": true,  "start": "09:00", "end": "18:00" },
     *   "tuesday":   { "enabled": true,  "start": "09:00", "end": "18:00" },
     *   ...
     *   "sunday":    { "enabled": false, "start": "",      "end": ""      }
     * }
     */
    @Column({ type: 'jsonb' })
    schedule!: Record<string, { enabled: boolean; start: string; end: string }>;

    /** List of holiday dates in ISO format */
    @Column({ type: 'jsonb', default: '[]' })
    holidays!: Array<{ date: string; name: string }>;

    @Column({ type: 'boolean', default: true })
    isDefault!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
