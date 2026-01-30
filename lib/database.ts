import { ClientDTO, ClientResponseDTO } from '@/dtos/ClientDTO';
import { ProjectDTOCreate, ProjectDTOUpdate, ProjectItemDTO, ProjectItemDTOCreate, ProjectResponseDTO } from '@/dtos/ProjectDTO';
import { ScheduleDTO, ScheduleDTOCreate, ScheduleDTOUpdate, ScheduleResponseDTO } from '@/dtos/ScheduleDTO';
import * as SQLite from 'expo-sqlite';


export async function dbMigrate(db: SQLite.SQLiteDatabase) {
  console.log("[DATABASE MIGRATION START]")
  await db.execAsync(`
    -- ===============================
    --             PRAGMAs
    -- ===============================
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA foreign_keys = ON;
        PRAGMA temp_store = MEMORY;
        PRAGMA cache_size = -1024;
        PRAGMA mmap_size = 268435456;
        PRAGMA optimize;
    
    -- ===============================
    --             TABLES
    -- ===============================

    -- 1. Metadata and settings
    CREATE TABLE IF NOT EXISTS app_info (
        key TEXT NOT NULL PRIMARY KEY,
        value TEXT NOT NULL
    );
    
    -- 2. Client management
    CREATE TABLE IF NOT EXISTS clients (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        nickname TEXT,
        phone TEXT,
        email TEXT,
        address TEXT, -- Essential for furniture delivery/assembly
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP
    );
    
    -- 3. Projects (The core of the business)    
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        clientId INTEGER NOT NULL,
        title TEXT NOT NULL, -- e.g., "Kitchen Cabinet - Mr. John"
        description TEXT,
        totalValue REAL DEFAULT 0.0,
        laborValue REAL DEFAULT 0.0,
        fixedCosts REAL DEFAULT 0.0,
        profitMargin REAL DEFAULT 0,
        status TEXT CHECK(status IN ('budget', 'measurement', 'production', 'assembly', 'finished', 'cancelled')) DEFAULT 'budget',
        deadline DATE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (clientId) REFERENCES clients (id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS project_schedules (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        type TEXT CHECK(type IN ('measurement', 'assembly')) NOT NULL,
        scheduledAt DATETIME NOT NULL, -- Date and time of the appointment
        notes TEXT,
        completed INTEGER DEFAULT 0, -- 0 for pending, 1 for done
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (projectId) REFERENCES projects (id) ON DELETE CASCADE
    );
    
    -- 4. Budget items (Detailed materials/parts for each project)
    CREATE TABLE IF NOT EXISTS project_items (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        description TEXT NOT NULL, -- e.g., "MDF Board White 18mm"
        quantity REAL DEFAULT 1,
        unitPrice REAL DEFAULT 0.0,
        FOREIGN KEY (projectId) REFERENCES projects (id) ON DELETE CASCADE
    );

    -- 5. Financial tracking (Payments received from client)
    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT, -- e.g., "Cash", "Credit Card", "Pix"
        payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        notes TEXT,
        FOREIGN KEY (projectId) REFERENCES projects (id) ON DELETE CASCADE
    );
    
    -- 6. Attachments/Photos (To store file paths for project photos or PDFs)
    CREATE TABLE IF NOT EXISTS attachments (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        path TEXT NOT NULL,
        type TEXT, -- e.g., "image", "pdf"
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (projectId) REFERENCES projects (id) ON DELETE CASCADE
    );

  `
  ).catch(error => console.log("DATABASE MIGRATION ERROR", error));
  console.log("[DATABASE MIGRATION END]")
}


export async function dbReadAll<T>(db: SQLite.SQLiteDatabase, table: string): Promise<T[]> {
  const r = await db
    .getAllAsync<T>(`SELECT * FROM ${table};`)
    .catch(error => console.log(`error dbReadAll ${table}`, error))
  return r ? r : []
}


export async function dbCountRows(db: SQLite.SQLiteDatabase, table: string): Promise<number> {
  const r = await db.getFirstAsync<{total: number}>(
    `SELECT count(*) as total FROM ${table};`
  )
  return r ? r.total : 0
}


export async function dbListTable(db: SQLite.SQLiteDatabase, table: string) {
  const r = await db
    .getAllAsync(`SELECT * FROM ${table};`)
    .catch(error => console.log("error dbListTable", error))
  r ? r.forEach(i => console.log(i)) : null
}


export async function dbCleanTable(db: SQLite.SQLiteDatabase, table: string) {
  await db
    .runAsync(`DELETE FROM ${table};`)
    .catch(error => console.log(`error dbCleanTable ${table}`, error))
}


export async function dbClearDatabase(db: SQLite.SQLiteDatabase) {
  await dbCleanTable(db, 'clients')
  await dbCleanTable(db, 'projects')
  await dbCleanTable(db, 'project_items')
  await dbCleanTable(db, 'payments')
  await dbCleanTable(db, 'attachments')
  console.log("[DATABASE CLEAR]")
}


export async function dbReadInfo(
  db: SQLite.SQLiteDatabase, 
  name: string,
  defaultValue: string = ''
): Promise<string> {
  const r = await db.getFirstAsync<{value: string}>(
    'SELECT value FROM app_info WHERE name = ?;',
    [name]
  ).catch(error => console.log("error dbReadInfo", name, defaultValue, error))

  if (!r) {
    await dbSetInfo(db, name, defaultValue)
    return defaultValue
  }

  return r.value
}


export async function dbSetInfo(db: SQLite.SQLiteDatabase, name: string, value: string) {
  await db.runAsync(
    `
      INSERT OR REPLACE INTO 
        app_info (name, value)
      VALUES
        (?,?);
    `,
    [name, value]
  ).catch(error => console.log("error dbSetInfo", error))
}


export async function dbListClientes(db: SQLite.SQLiteDatabase): Promise<ClientResponseDTO[]> {
    const rows = await db.getAllAsync(
        `
            SELECT 
                * 
            FROM
                clients
            ORDER BY
                createdAt DESC
        `
    )
    return rows as ClientResponseDTO[] ?? []
}

export async function dbCreateClient(db: SQLite.SQLiteDatabase, client: ClientDTO) {
  const result = await db.runAsync(
    `
        INSERT INTO clients (
            name, 
            nickname, 
            phone, 
            email, 
            address
        ) 
        VALUES 
            (?, ?, ?, ?, ?);
    `,
    [
        client.name.trim(), 
        (client.nickname || '').trim(),
        (client.phone || '').trim(),
        (client.email || '').trim(),
        (client.address || '').trim()
    ]
  );
  
  return result;
}

export async function dbGetClientById(db: SQLite.SQLiteDatabase, id: number): Promise<ClientResponseDTO | null> {
    const row = await db.getFirstAsync(
        `
            SELECT
                *
            FROM
                clients
            WHERE
                id = ?;
        `,
        [id]
    )    
    return row ? row as ClientResponseDTO : null
}


export async function dbEditClient(db: SQLite.SQLiteDatabase, client: ClientDTO) {
    try {
        const result = await db.runAsync(
            `
                UPDATE 
                    clients
                SET
                    name = ?,
                    nickname = ?,
                    email = ?,
                    phone = ?,
                    address = ?,
                    updated_at = ?
                WHERE
                    id = ?;
            `,
            [
                client.name.trim(),
                (client.nickname || '').trim(), 
                (client.email || '').trim(),
                (client.phone || '').trim(),
                (client.address || '').trim(),
                new Date().toISOString(),
                client.id!
            ]
        );
        return result; 
    } catch (err) {
        console.error("Database Update Error:", err);
        throw err; // Re-throw so the UI can catch it and show a Toast
    }
}

export async function dbDeleteClient(db: SQLite.SQLiteDatabase, clientId: number) {
    await db.runAsync("DELETE FROM clients WHERE id = ?;", [clientId])
}


export async function dbDeleteProject(db: SQLite.SQLiteDatabase, projectId: number) {
    await db.runAsync("DELETE FROM projects WHERE id = ?;", [projectId])
}


export async function dbCreateProject(db: SQLite.SQLiteDatabase, project: ProjectDTOCreate) {
    await db.runAsync(
        `INSERT INTO projects (
          clientId, 
          title, 
          description,           
          status, 
          deadline         
        ) 
        VALUES 
          (?, ?, ?, ?, ?)`,
        [
            project.clientId,
            project.title.trim(),
            (project.description || '').trim(),            
            'budget',
            project.deadline || ''            
        ]
    );
}


export async function dbUpdateProject(db: SQLite.SQLiteDatabase, project: ProjectDTOUpdate) {
    await db.runAsync(
        `UPDATE 
            projects 
         SET 
            title = ?, 
            description = ?, 
            totalValue = ?,
            laborValue = ?,
            profitMargin = ?,
            fixedCosts = ?,
            status = ?, 
            deadline = ?, 
            updatedAt = ?
         WHERE 
            id = ?;`,
        [
            project.title.trim(),
            (project.description || '').trim(),
            project.totalValue,
            project.laborValue,
            project.profitMargin,
            project.fixedCosts,
            project.status.trim(),
            project.deadline || '',
            new Date().toISOString(),
            project.id
        ]
    );
}


export async function dbUpdateProjectDeadline(db: SQLite.SQLiteDatabase, projectId: number, deadline: string) {
    await db.runAsync(
        `
            UPDATE
                projects
            SET
                deadline = ?
            WHERE
                id = ?;
        `,
        [
            deadline,
            projectId
        ]
    )    
}

export async function dbUpdateProjectStatus(db: SQLite.SQLiteDatabase, projectId: number, status: string) {
    await db.runAsync(
        `
            UPDATE  
                projects
            SET
                status = ?
            WHERE
                id = ?;
        `,
        [
            status,
            projectId
        ]
    )    
}

export async function dbUpdateProjectTotalValue(db: SQLite.SQLiteDatabase, projectId: number, totalValue: number) {
    await db.runAsync(
        `
            UPDATE
                projects
            SET
                totalValue = ?
            WHERE
                id = ?;
        `,
        [
            totalValue,
            projectId
        ]
    )    
}


export async function dbGetProjectById(db: SQLite.SQLiteDatabase, id: number): Promise<ProjectResponseDTO | null> {
    return await db.getFirstAsync<ProjectResponseDTO>(
        `
            SELECT 
                projects.*,
                clients.name as clientName
            FROM 
                projects 
            JOIN
                clients ON clients.id = projects.clientId 
            WHERE 
                projects.id = ?;
        `,
        [id]
    );
}


export async function dbGetProjectDTOUpdateById(db: SQLite.SQLiteDatabase, id: number): Promise<ProjectDTOUpdate | null> {
    return await db.getFirstAsync<ProjectDTOUpdate>(
        `
            SELECT 
                projects.*,
                clients.name as clientName
            FROM 
                projects 
            JOIN
                clients ON clients.id = projects.clientId 
            WHERE 
                projects.id = ?;
        `,
        [id]
    );
}

export async function dbListProjectsByClient(db: SQLite.SQLiteDatabase, clientId: number): Promise<ProjectResponseDTO[]> {
    return await db.getAllAsync<ProjectResponseDTO>(
        "SELECT * FROM projects WHERE clientId = ? ORDER BY createdAt DESC",
        [clientId]
    );
}


export async function dbGetProjectItems(db: SQLite.SQLiteDatabase, projectId: number): Promise<ProjectItemDTO[]> {
    const rows = await db.getAllAsync(
        `
            SELECT
                *
            FROM
                project_items
            WHERE
                projectId = ?
            ORDER BY
                id DESC
        `,
        [projectId]
    )
    return rows ? rows as ProjectItemDTO[] : []
}


export async function dbCreateProjectItem(db: SQLite.SQLiteDatabase, item: ProjectItemDTOCreate): Promise<ProjectItemDTO> {
    const row = await db.getFirstAsync<ProjectItemDTO>(
        `
            INSERT INTO project_items (
                projectId,
                description,
                quantity,
                unitPrice
            )
            VALUES 
                (?, ?, ?, ?)
            RETURNING 
                *;
        `,
        [
            item.projectId,
            item.description,
            item.quantity,
            item.unitPrice
        ]
    );

    if (!row) {
        throw new Error("Erro ao criar item do projeto: Nenhum dado retornado.");
    }

    return row;
}

export async function dbUpdateProjectDescription(db: SQLite.SQLiteDatabase, projectId: number, description: string) {
    await db.runAsync(
        "UPDATE projects SET description = ? WHERE id = ?",
        [description, projectId]
    )    
}

export async function dbDeleteProjectItem(db: SQLite.SQLiteDatabase, itemId: number) {
    await db.runAsync("DELETE FROM project_items WHERE id = ?;", [itemId])    
}


export async function dbUpdateProjectItem(db: SQLite.SQLiteDatabase, item: ProjectItemDTO) {
    await db.runAsync(
        `
            UPDATE
                project_items
            SET
                description = ?,
                quantity = ?,
                unitPrice = ?
            WHERE
                id = ?;
        `,
        [
            item.description,
            item.quantity,
            item.unitPrice,
            item.id
        ]
    )    
}


// SELECT: Lista todos os agendamentos com nomes de projeto e cliente (Para a Agenda Geral)
export async function dbGetSchedules(db: SQLite.SQLiteDatabase): Promise<ScheduleResponseDTO[]> {
    return await db.getAllAsync<ScheduleResponseDTO>(
        `SELECT 
            s.*, 
            p.title as project_title, 
            c.name as clientName
         FROM 
            project_schedules s
         JOIN 
            projects p ON s.projectId = p.id
         JOIN 
            clients c ON p.clientId = c.id
         ORDER BY 
            s.scheduledAt ASC`
    );
}

// SELECT: Lista agendamentos de um projeto específico
export async function dbGetSchedulesByProject(db: SQLite.SQLiteDatabase, projectId: number): Promise<ScheduleDTO[]> {
    return await db.getAllAsync<ScheduleDTO>(
        `
            SELECT 
                * 
            FROM 
                project_schedules 
            WHERE 
                projectId = ? 
            ORDER BY 
                scheduledAt DESC;
        `,
        [projectId]
    );
}

// INSERT: Criar novo agendamento
export async function dbCreateSchedule(db: SQLite.SQLiteDatabase, schedule: ScheduleDTOCreate): Promise<ScheduleDTO> {
    const result = await db.getFirstAsync<ScheduleDTO>(
        `
        INSERT INTO project_schedules (
            projectId, 
            type, 
            scheduledAt, 
            notes
        )
        VALUES 
            (?, ?, ?, ?)
        RETURNING 
            *;
        `,
        [schedule.projectId, schedule.type, schedule.scheduledAt, schedule.notes || '']
    );
    if (!result) throw new Error("Falha ao criar agendamento");
    return result;
}

// UPDATE: Atualizar data, notas ou status de conclusão
export async function dbUpdateSchedule(db: SQLite.SQLiteDatabase, schedule: ScheduleDTOUpdate) {
    await db.runAsync(
        `
        UPDATE 
            project_schedules 
        SET 
            scheduledAt = COALESCE(?, scheduledAt), 
            notes = COALESCE(?, notes), 
            completed = COALESCE(?, completed),
            updated_at = CURRENT_TIMESTAMP
        WHERE 
            id = ?;
        `, 
        [
            schedule.scheduledAt ?? null, 
            schedule.notes ?? '', 
            schedule.completed ?? 0, 
            schedule.id
    ]
    )    
}

// DELETE: Remover agendamento
export async function dbDeleteSchedule(db: SQLite.SQLiteDatabase, id: number) {
    await db.runAsync("DELETE FROM project_schedules WHERE id = ?;", [id]);
}


export async function dbGetAttachments(db: SQLite.SQLiteDatabase, projectId: number) {
  return await db.getAllAsync<{id: number, path: string, type: string}>(
    "SELECT * FROM attachments WHERE projectId = ? ORDER BY type ASC, createdAt DESC",
    [projectId]
  );
}

export async function dbCreateAttachment(db: SQLite.SQLiteDatabase, projectId: number, path: string, type: string) {
  await db.runAsync(
    "INSERT INTO attachments (projectId, path, type) VALUES (?, ?, ?)",
    [projectId, path, type]
  );
}

export async function dbDeleteAttachment(db: SQLite.SQLiteDatabase, id: number) {
  await db.runAsync("DELETE FROM attachments WHERE id = ?", [id]);
}


export async function dbUpdateAttachmentPath(db: SQLite.SQLiteDatabase, id: number, newPath: string) {
  await db.runAsync(
    "UPDATE attachments SET path = ? WHERE id = ?",
    [newPath, id]
  );
}

export async function dbGetDashboardStats(db: SQLite.SQLiteDatabase) {
  const query = `
    SELECT 
      COUNT(*) as totalProjects,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'in_production' THEN 1 ELSE 0 END) as production,
      SUM(totalValue) as totalReceivable,
      SUM(CASE WHEN deadline < date('now') AND status != 'completed' THEN 1 ELSE 0 END) as overdue
    FROM projects
  `;
  return await db.getFirstAsync<any>(query);
}