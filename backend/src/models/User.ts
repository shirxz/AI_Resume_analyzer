import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Resume } from './Resume';
import { JobDescription } from './JobDescription';
import { ResumeAnalysis } from './ResumeAnalysis';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column()
  name!: string;

  @Column({ default: 'user' })
  role!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Resume, (resume) => resume.user)
  resumes!: Resume[];

  @OneToMany(() => JobDescription, (job) => job.user)
  jobs!: JobDescription[];

  @OneToMany(() => ResumeAnalysis, (analysis) => analysis.user)
  analyses!: ResumeAnalysis[];
}
