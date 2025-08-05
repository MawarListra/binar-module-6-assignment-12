import { NextResponse } from "next/server";
import { UsersService } from "@/lib/users-service";

/**
 * 🚀 REFACTORED Users API - Assignment 12
 *
 * Improvements:
 * ✅ Separation of concerns dengan service layer
 * ✅ Proper input validation
 * ✅ Pagination support
 * ✅ Optimized database queries
 * ✅ Better error handling
 * ✅ Type safety
 */
export async function GET(request: Request) {
  console.time("Users API Execution - Refactored");

  try {
    // ✅ Proper URL parsing dengan validation
    const url = new URL(request.url);
    const division = url.searchParams.get("division");
    const limit = parseInt(url.searchParams.get("limit") || "20");
    const offset = parseInt(url.searchParams.get("offset") || "0");
    const includeStats = url.searchParams.get("includeStats") === "true";

    // ✅ Input validation
    if (limit < 1 || limit > 100) {
      console.timeEnd("Users API Execution - Refactored");
      return NextResponse.json(
        { message: "Limit must be between 1 and 100" },
        { status: 400 }
      );
    }

    if (offset < 0) {
      console.timeEnd("Users API Execution - Refactored");
      return NextResponse.json(
        { message: "Offset must be non-negative" },
        { status: 400 }
      );
    }

    // ✅ Division validation
    if (
      division &&
      division !== "all" &&
      !UsersService.validateDivision(division)
    ) {
      console.timeEnd("Users API Execution - Refactored");
      return NextResponse.json(
        { message: "Invalid division specified" },
        { status: 400 }
      );
    }

    // ✅ Use service layer untuk business logic
    const result = await UsersService.getUsers({
      division: division || undefined,
      limit,
      offset,
      includeStats,
    });

    console.timeEnd("Users API Execution - Refactored");

    // ✅ Clean dan consistent response format
    return NextResponse.json({
      success: true,
      data: result.users,
      pagination: result.pagination,
      total: result.total,
      stats: result.stats,
      filteredBy: division || "all",
      message: "Users retrieved successfully",
    });
  } catch (error) {
    console.error("Users API error:", error);
    console.timeEnd("Users API Execution - Refactored");

    // ✅ Better error handling dengan proper typing
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? errorMessage : undefined,
      },
      { status: 500 }
    );
  }
}
