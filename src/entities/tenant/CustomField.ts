import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum CustomFieldType {
    TEXT = 'text',
    NUMBER = 'number',
    DROPDOWN = 'dropdown',
    CHECKBOX = 'checkbox',
    DATE = 'date',
    TEXTAREA = 'textarea',
}

export enum CustomFieldAppliesTo {
    TICKET = 'ticket',
    CONTACT = 'contact',
    COMPANY = 'company',
}

@Entity()
export class CustomField {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    label!: string;

    @Column({ type: 'varchar', length: 100 })
    fieldKey!: string;

    @Column({ type: 'enum', enum: CustomFieldType, default: CustomFieldType.TEXT })
    fieldType!: CustomFieldType;

    @Column({ type: 'enum', enum: CustomFieldAppliesTo })
    appliesTo!: CustomFieldAppliesTo;

    @Column({ type: 'boolean', default: false })
    isRequired!: boolean;

    /** Dropdown options as JSON array, e.g. ["Option A", "Option B"] */
    @Column({ type: 'jsonb', default: '[]' })
    options!: string[];

    @Column({ type: 'int', default: 0 })
    position!: number;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
