import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';

@Entity('messages')
export class Message {
    @PrimaryColumn('varchar', { length: 255 })
    id: string;

    @Column('varchar', { length: 255, name: 'chat_id' })
    chatId: string;

    @ManyToOne(() => require('./chat.entity').Chat, (chat: any) => chat.messages, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'chat_id' })
    chat: any;

    @Column('varchar', { length: 255, name: 'sender_id' })
    senderId: string;

    @Column('text')
    content: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;
}

