export interface UpcomingDeadlineDTO {
  title: string;
  deadline: string | null;
  status: string;
  clientName: string | null;
}


export interface DashboardStatsDTO {
  totalProjects: number;
  inProgressCount: number; // Geral (tudo que não é orçamento, concluído ou cancelado)
  totalBaseCosts: number;
  netEarnings: number;
  // Status Detalhados
  countBudget: number;      // Orçamento
  countMeasurement: number; // Medição
  countProduction: number;  // Produção
  countAssembly: number;    // Montagem
  countFinished: number;    // Finalizado
  countCancelled: number;   // Cancelado
  upcomingDeadlines: UpcomingDeadlineDTO[];
}