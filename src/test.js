import trueCoord from "./index.js";

async function test() {
  console.log("🧪 Testing trueCoord with comprehensive country data...\n");

  // Test 1: Country lookup
  console.log("1️⃣ Country Lookup:");
  const pk = trueCoord.country("Pakistan");
  console.log(pk);
  console.log("");

  // Test 2: Country by ISO code
  console.log("2️⃣ Country by ISO Code:");
  const us = trueCoord.country("US");
  console.log(`${us.name} - ${us.flag} - Capital: ${us.capital}`);
  console.log("");

  // Test 3: Get all countries in a region
  console.log("3️⃣ Countries in Asia (first 5):");
  const asianCountries = trueCoord.getByRegion("Asia");
  console.log(asianCountries.slice(0, 5));
  console.log(`Total: ${asianCountries.length} countries`);
  console.log("");

  // Test 4: Get neighboring countries
  console.log("4️⃣ Neighbors of Pakistan:");
  const neighbors = trueCoord.getNeighbors("Pakistan");
  neighbors.forEach((n) => console.log(`  ${n.flag} ${n.name}`));
  console.log("");

  // Test 5: Reverse geocoding
  console.log("5️⃣ Reverse Geocoding (New York):");
  try {
    console.log(location);
  } catch (error) {
    console.log("Error:", error.message);
  }
  console.log("");

  // Test 6: Forward geocoding
  console.log("6️⃣ Forward Geocoding (Eiffel Tower):");
  try {
    const coords = await trueCoord.geocode("Eiffel Tower, Paris");
    console.log(coords);
  } catch (error) {
    console.log("Error:", error.message);
  }
  console.log("");

  // Test 7: Distance between countries
  console.log("7️⃣ Distance Calculation:");
  try {
    const dist1 = await trueCoord.distance("Pakistan", "India");
    console.log(`Pakistan to India: ${dist1}`);

    const dist2 = await trueCoord.distance("London", "Paris");
    console.log(`London to Paris: ${dist2}`);

    const dist3 = await trueCoord.distance("US", "China", "miles");
    console.log(`USA to China: ${dist3}`);
  } catch (error) {
    console.log("Error:", error.message);
  }
  console.log("");

  // Test 8: Get all countries (first 10)
  console.log("8️⃣ All Countries (first 10):");
  const allCountries = trueCoord.getAllCountries();
  allCountries.slice(0, 10).forEach((c) => {
    console.log(`  ${c.flag} ${c.name} (${c.code})`);
  });
  console.log(`Total: ${allCountries.length} countries in database`);
  console.log("");

  console.log("✅ All tests completed!");
}

test().catch(console.error);
