

export interface ClientDTO {
    id?: number | null;
    name: string;
    nickname?: string;
    phone?: string;
    email?: string;
    address?: string;
    cpf?: string
    observation?: string
}


export interface ClientResponseDTO {
    id: number;
    name: string;
    nickname?: string;
    phone?: string;
    email?: string;
    address?: string;
    cpf?: string
    observation?: string
    created_at: string;
    updated_at: string;
}