import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Resume } from './Resume';
import { JobDescription } from './JobDescription';
import { User } from './User';

@Entity('resume_analyses')
export class ResumeAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Resume, (resume) => resume.analyses)
  resume!: Resume;

  @ManyToOne(() => JobDescription, (job) => job.analyses)
  jobDescription!: JobDescription;

  @ManyToOne(() => User, (user) => user.analyses)
  user!: User;

  @Column({ type: 'float', nullable: true })
  atsScore?: number;

  @Column({ type: 'simple-json', nullable: true })
  missingSkills?: object;

  @Column({ type: 'simple-json', nullable: true })
  strengths?: object;

  @Column({ type: 'simple-json', nullable: true })
  suggestions?: object;

  @Column({ type: 'simple-json', nullable: true })
  aiOutput?: object;

  @Column({ default: 'pending' })
  analysisStatus!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
