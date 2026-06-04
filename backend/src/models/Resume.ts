import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { ResumeAnalysis } from './ResumeAnalysis';

@Entity('resumes')
export class Resume {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  filename!: string;

  @Column()
  filePath!: string;

  @Column({ default: 'uploaded' })
  status!: string;

  @Column({ type: 'text', nullable: true })
  textSummary?: string;

  @ManyToOne(() => User, (user) => user.resumes)
  user!: User;

  @OneToMany(() => ResumeAnalysis, (analysis) => analysis.resume)
  analyses!: ResumeAnalysis[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
