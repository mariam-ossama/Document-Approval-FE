
import { DemoUser } from '../models/user.model';

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'USR-001',
    username: 'ahmed',
    password: 'default123',
    fullName: 'Ahmed El-Mansoury',
    role: 'Engineer',
    department: 'Exploration',
    jobTitle: 'Lead Subsurface Petrophysicist',
    sector: 'Sector-09 Core Lab',
    sampleAsset: 'Geological Report #GEO-402',
    sampleDescription: 'Seismic Horizon V-34',
    icon: 'terrain'
  },
  {
    id: 'USR-002',
    username: 'sara',
    password: 'default123',
    fullName: 'Sara',
    role: 'Engineer',
    department: 'Production',
    jobTitle: 'Production & Well Logging Engineer',
    sector: 'Production Operations',
    sampleAsset: 'Well Log #PRD-8821',
    sampleDescription: 'Monthly Flow Data Oct',
    icon: 'water_drop'
  },
  {
    id: 'USR-003',
    username: 'mona',
    password: 'default123',
    fullName: 'Mona',
    role: 'Manager',
    department: 'Management',
    jobTitle: 'Field Operations Manager',
    sector: 'Technical Verification',
    sampleAsset: 'Final Approval / Rejection',
    sampleDescription: 'Regulatory Sign-off Level 3',
    icon: 'verified_user'
  }
];
