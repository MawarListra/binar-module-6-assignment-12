import { executeQuery } from "./database";

// Types untuk better type safety
export interface UserQueryOptions {
  division?: string;
  limit?: number;
  offset?: number;
  includeStats?: boolean;
}

export interface UserBasic {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role?: string;
  division?: string;
  address?: string;
  phoneNumber?: string;
  birthDate?: string;
  bio?: string;
  profileJson?: any;
  createdAt: Date;
}

export interface UserResponse {
  users: UserBasic[];
  total: number;
  pagination: {
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  stats?: UserStats;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  usersByDivision: Record<string, number>;
}

/**
 * Optimized Users Service
 * Separation of concerns dan performance optimization
 */
export class UsersService {
  /**
   * Get users dengan query optimized dan pagination
   */
  static async getUsers(options: UserQueryOptions = {}): Promise<UserResponse> {
    const {
      division,
      limit = 20, // Default pagination
      offset = 0,
      includeStats = false,
    } = options;

    console.time("UsersService.getUsers");

    try {
      // Step 1: Get main user data dengan optimized query
      const users = await this.fetchUsersData(division, limit, offset);

      // Step 2: Get total count untuk pagination
      const total = await this.getUsersCount(division);

      // Step 3: Get stats jika diperlukan (optional)
      const stats = includeStats ? await this.getUsersStats() : undefined;

      console.timeEnd("UsersService.getUsers");

      return {
        users,
        total,
        pagination: {
          limit,
          offset,
          hasMore: offset + limit < total,
        },
        stats,
      };
    } catch (error) {
      console.timeEnd("UsersService.getUsers");
      throw error;
    }
  }

  /**
   * Optimized query untuk main user data
   * Menghilangkan subqueries yang tidak perlu
   */
  private static async fetchUsersData(
    division?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<UserBasic[]> {
    console.time("UsersService.fetchUsersData");

    // Query yang jauh lebih sederhana dan efisien
    let query = `
      SELECT 
        u.id,
        u.username,
        u.full_name,
        u.birth_date,
        u.bio,
        u.profile_json,
        u.address,
        u.phone_number,
        u.created_at,
        u.updated_at,
        a.email,
        ur.role,
        ud.division_name
      FROM users u
      LEFT JOIN auth a ON u.auth_id = a.id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN user_divisions ud ON u.id = ud.user_id
    `;

    const params: (string | number)[] = [];
    let paramIndex = 1;

    // Safe parameterized query untuk division filter
    if (division && division !== "all") {
      query += ` WHERE ud.division_name = $${paramIndex}`;
      params.push(division);
      paramIndex++;
    }

    // Add ordering dan pagination
    query += ` 
      ORDER BY u.created_at DESC 
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(limit, offset);

    const result = await executeQuery(query, params);

    console.timeEnd("UsersService.fetchUsersData");

    // Simplified data transformation
    return result.rows.map((row) => ({
      id: row.id,
      username: row.username,
      fullName: row.full_name,
      email: row.email,
      role: row.role,
      division: row.division_name,
      address: row.address,
      phoneNumber: row.phone_number,
      birthDate: row.birth_date,
      bio: row.bio,
      profileJson: row.profile_json,
      createdAt: row.created_at,
    }));
  }

  /**
   * Get total count untuk pagination
   */
  private static async getUsersCount(division?: string): Promise<number> {
    console.time("UsersService.getUsersCount");

    let query = `
      SELECT COUNT(DISTINCT u.id) as total
      FROM users u
      LEFT JOIN user_divisions ud ON u.id = ud.user_id
    `;

    const params: string[] = [];

    if (division && division !== "all") {
      query += ` WHERE ud.division_name = $1`;
      params.push(division);
    }

    const result = await executeQuery(query, params);

    console.timeEnd("UsersService.getUsersCount");

    return parseInt(result.rows[0].total);
  }

  /**
   * Get users statistics (optional)
   * Hanya dijalankan ketika diperlukan
   */
  private static async getUsersStats(): Promise<UserStats> {
    console.time("UsersService.getUsersStats");

    // Parallel queries untuk better performance
    const [totalResult, divisionResult] = await Promise.all([
      executeQuery("SELECT COUNT(*) as total FROM users"),
      executeQuery(`
        SELECT 
          ud.division_name,
          COUNT(*) as count
        FROM user_divisions ud
        GROUP BY ud.division_name
        ORDER BY count DESC
      `),
    ]);

    console.timeEnd("UsersService.getUsersStats");

    const usersByDivision = divisionResult.rows.reduce((acc, row) => {
      acc[row.division_name] = parseInt(row.count);
      return acc;
    }, {} as Record<string, number>);

    return {
      totalUsers: parseInt(totalResult.rows[0].total),
      activeUsers: 0, // Could be implemented later if needed
      usersByDivision,
    };
  }

  /**
   * Utility function untuk validation
   */
  static validateDivision(division: string): boolean {
    const validDivisions = [
      "Tech",
      "QA",
      "HR",
      "Marketing",
      "Finance",
      "Sales",
      "Operations",
      "Legal",
      "Design",
      "Product",
    ];
    return validDivisions.includes(division);
  }
}
