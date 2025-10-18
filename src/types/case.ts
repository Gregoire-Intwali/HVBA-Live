export interface Case {
  id: string;
  chamber: string;
  rolNumber: string;
  caseName: string;
  date: string;
  hour: string;
  settlementCode: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'volledig';
  judgeId: string;
  subscribedLawyers: string[];
  createdAt: string;
}

export interface CaseSubscription {
  id: string;
  caseId: string;
  lawyerId: string;
  subscribedAt: string;
}