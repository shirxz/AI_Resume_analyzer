import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { ResumeAnalysis } from './ResumeAnalysis';

@Entity('job_descriptions')
export class JobDescription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  roleTitle!: string;

  @Column({ nullable: true })
  companyName?: string;

  @Column({ nullable: true })
  experienceLevel?: string;

  @Column({ nullable: true })
  employmentType?: string;

  @Column({ nullable: true })
  location?: string;

  @Column({ nullable: true })
  salaryRange?: string;

  @Column({ type: 'simple-array', nullable: true })
  skillsRequired?: string[];

  @Column({ type: 'text' })
  jobDescription!: string;

  @Column({ type: 'text', nullable: true })
  jobSummary?: string;

  @Column({ nullable: true })
  embeddingCollectionId?: string;

  @Column({ default: 'text' })
  sourceType!: string;

  @ManyToOne(() => User, (user) => user.jobs)
  user!: User;

  @OneToMany(() => ResumeAnalysis, (analysis) => analysis.jobDescription)
  analyses!: ResumeAnalysis[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
