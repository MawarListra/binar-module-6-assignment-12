/**
 * 🚀 Performance Testing Script - Assignment 12
 * Script untuk test performa sebelum dan sesudah refactor
 */

// Test menggunakan fetch API
async function testUsersAPI() {
  console.log("🔥 Testing Users API Performance...\n");

  const baseUrl = "http://localhost:3000/api/users";

  // Test scenarios
  const scenarios = [
    { name: "All Users (Default)", url: baseUrl },
    { name: "With Pagination", url: `${baseUrl}?limit=10&offset=0` },
    { name: "Filter by Division", url: `${baseUrl}?division=Tech` },
    { name: "With Stats", url: `${baseUrl}?includeStats=true&limit=5` },
    { name: "Large Limit", url: `${baseUrl}?limit=50` },
  ];

  for (const scenario of scenarios) {
    console.log(`📊 Testing: ${scenario.name}`);
    console.time(`⏱️  ${scenario.name} - Total Time`);

    try {
      const response = await fetch(scenario.url);
      const data = await response.json();

      console.timeEnd(`⏱️  ${scenario.name} - Total Time`);

      if (data.success) {
        console.log(`✅ Status: Success`);
        console.log(`📦 Data Count: ${data.data?.length || 0}`);
        console.log(`📊 Total Records: ${data.total}`);
        if (data.pagination) {
          console.log(
            `📄 Pagination: Limit ${data.pagination.limit}, Has More: ${data.pagination.hasMore}`
          );
        }
        if (data.stats) {
          console.log(`📈 Stats: Total Users ${data.stats.totalUsers}`);
        }
      } else {
        console.log(`❌ Error: ${data.message}`);
      }
    } catch (error) {
      console.timeEnd(`⏱️  ${scenario.name} - Total Time`);
      console.log(`❌ Error: ${error.message}`);
    }

    console.log("─".repeat(50));
  }
}

// Performance benchmark comparison
async function benchmarkComparison() {
  console.log("\n🏁 Performance Benchmark Results\n");

  // Test multiple iterations untuk average
  const iterations = 5;
  const times = [];

  console.log(`🔄 Running ${iterations} iterations...`);

  for (let i = 0; i < iterations; i++) {
    const start = performance.now();

    try {
      const response = await fetch("http://localhost:3000/api/users?limit=20");
      await response.json();

      const end = performance.now();
      const duration = end - start;
      times.push(duration);

      console.log(`Iteration ${i + 1}: ${duration.toFixed(2)}ms`);
    } catch (error) {
      console.log(`Iteration ${i + 1}: Error - ${error.message}`);
    }
  }

  if (times.length > 0) {
    const average = times.reduce((a, b) => a + b, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);

    console.log("\n📊 Performance Summary:");
    console.log(`⚡ Average: ${average.toFixed(2)}ms`);
    console.log(`🏃 Fastest: ${min.toFixed(2)}ms`);
    console.log(`🐌 Slowest: ${max.toFixed(2)}ms`);
  }
}

// Memory usage check (Node.js environment)
function checkMemoryUsage() {
  if (typeof process !== "undefined" && process.memoryUsage) {
    const memory = process.memoryUsage();
    console.log("\n💾 Memory Usage:");
    console.log(`RSS: ${(memory.rss / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Heap Used: ${(memory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(
      `Heap Total: ${(memory.heapTotal / 1024 / 1024).toFixed(2)} MB`
    );
  }
}

// Main testing function
async function runPerformanceTests() {
  console.log("🚀 Users API Performance Test - Assignment 12");
  console.log("=" * 60);

  await testUsersAPI();
  await benchmarkComparison();
  checkMemoryUsage();

  console.log("\n✨ Performance testing completed!");
}

// Run tests jika script dijalankan langsung
if (typeof window === "undefined") {
  // Node.js environment
  runPerformanceTests().catch(console.error);
} else {
  // Browser environment
  console.log(
    "🌐 Browser environment detected. Call runPerformanceTests() manually."
  );
}

// Export untuk usage di browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { testUsersAPI, benchmarkComparison, runPerformanceTests };
}
