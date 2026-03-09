import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum SLAPriorityTarget {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    URGENT = 'urgent',
}

@Entity()
export class SLAPolicy {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'text', nullable: true })
    description!: string | null;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    /**
     * Targets stored as JSON:
     * {
     *   "low":    { "respondWithin": 480, "resolveWithin": 2880 },
     *   "medium": { "respondWithin": 240, "resolveWithin": 1440 },
     *   "high":   { "respondWithin": 60,  "resolveWithin": 480  },
     *   "urgent": { "respondWithin": 15,  "resolveWithin": 60   }
     * }
     * Values in minutes.
     */
    @Column({ type: 'jsonb' })
    targets!: Record<string, { respondWithin: number; resolveWithin: number }>;

    /** Escalation email address or user ID */
    @Column({ type: 'varchar', length: 255, nullable: true })
    escalationEmail!: string | null;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
