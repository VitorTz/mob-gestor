

export interface ScheduleDTO {
  id: number;
  projectId: number;
  type: 'measurement' | 'assembly';
  scheduledAt: string; // ISO format
  notes?: string;
  completed: number; // 0 or 1
  createdAt?: string;
  updatedAt?: string;
}

export interface ScheduleDTOCreate {
  projectId: number;
  type: 'measurement' | 'assembly';
  scheduledAt: string;
  notes?: string;
}

export interface ScheduleDTOUpdate {
  id: number;
  scheduledAt?: string;
  notes?: string;
  completed?: number;
}

// Útil para mostrar na Agenda Geral
export interface ScheduleResponseDTO extends ScheduleDTO {
  projectTitle: string;
  clientName: string;
}