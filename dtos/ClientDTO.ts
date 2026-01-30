

export interface ClientDTO {
    id?: number | null;
    name: string;
    nickname?: string;
    phone?: string;
    email?: string;
    address?: string;
}


export interface ClientResponseDTO {
    id: number;
    name: string;
    nickname?: string;
    phone?: string;
    email?: string;
    address?: string;
    created_at: string;
    updated_at: string;
}