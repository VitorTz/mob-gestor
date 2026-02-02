

export type ProjectStatus = 'budget' | 'measurement' | 'production' | 'assembly' | 'finished' | 'cancelled';

export interface ProjectDTO {
  id?: number | null;
  clientId: number;
  title: string;
  description?: string;
  totalValue: number;
  status: ProjectStatus;
  laborValue: number
  profitMargin: number
  fixed_costs: number
  deadline?: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface ProjectDTOUpdate {
  id: number
  clientName: string
  title: string
  description: string
  totalValue: number
  status: string
  laborValue: number
  profitMargin: number
  fixedCosts: number
  deadline?: string
}


export interface ProjectDTOCreate {
  clientId: number
  title: string
  deadline?: string
  description?: string
}

export interface ProjectResponseDTO extends ProjectDTO {
  id: number;
  clientName?: string;
}

export interface ProjectItemDTO {
  id: number
  projectId: number
  description: string
  quantity: number
  unitPrice: number
}


export interface ProjectItemDTOCreate {
  projectId: number
  description: string
  quantity: number
  unitPrice: number
}


export interface Budget {
  totalMaterialsCost: number;
  profitMargim: number;
  baseCost: number;
  totalValue: number;
  netProfit: number;
}


export interface ProjectScheduleDTO {
  clientName: string
  projectTitle: string
  id: number
  projectId: number
  type: string
  scheduledAt: string
  notes: string
  completed: number
}


export interface ProjectCatalogDTO {
  id: number;
  clientId: number;
  title: string;    
  status: string;
  clientName: string;
  thumbnailPath: string;
}