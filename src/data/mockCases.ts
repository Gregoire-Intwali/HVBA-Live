import { Case } from '@/types/case';

export const mockCases: Case[] = [
  {
    id: '1',
    chamber: 'B4E3',
    rolNumber: '2024/AR/1835',
    caseName: '2024/AR/1835',
    date: '2024-01-15',
    hour: '09:00',
    settlementCode: '747§2 al.3 Ger.W.',
    status: 'scheduled',
    judgeId: '2',
    subscribedLawyers: ['3'],
    createdAt: '2024-01-01'
  },
  {
    id: '2',
    chamber: 'B4E3',
    rolNumber: '2024/AR/1836',
    caseName: '2024/AR/1836',
    date: '2024-01-15',
    hour: '11:30',
    settlementCode: '612§1 Ger.W.',
    status: 'scheduled',
    judgeId: '2',
    subscribedLawyers: [],
    createdAt: '2024-01-01'
  },
  {
    id: '3',
    chamber: 'A2D1',
    rolNumber: '2024/AR/1837',
    caseName: '2024/AR/1837',
    date: '2024-01-15',
    hour: '14:00',
    settlementCode: '420 BW',
    status: 'in-progress',
    judgeId: '2',
    subscribedLawyers: ['3'],
    createdAt: '2024-01-01'
  },
  {
    id: '4',
    chamber: 'A2D1',
    rolNumber: '2024/AR/1838',
    caseName: '2024/AR/1838',
    date: '2024-01-15',
    hour: '16:30',
    settlementCode: '310§1 Sw.',
    status: 'scheduled',
    judgeId: '2',
    subscribedLawyers: [],
    createdAt: '2024-01-01'
  }
];