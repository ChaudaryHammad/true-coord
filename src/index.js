import countriesData from "./data/countries.json" assert { type: "json" };
class TrueCoord {
  constructor() {
    this.rawCountries = countriesData;

    this.countries = this.rawCountries.map((c) => ({
      name: c.name.common,
      officialName: c.name.official,
      code: c.cca2,
      code3: c.cca3,
      lat: c.latlng?.[0] || 0,
      lng: c.latlng?.[1] || 0,
      capital: c.capital ? c.capital[0] : null,
      region: c.region,
      subregion: c.subregion,
      flag: c.flag,
      area: c.area,
      population: c.population || null,
      languages: c.languages ? Object.values(c.languages) : [],
      currencies: c.currencies ? Object.keys(c.currencies) : [],
      altSpellings: c.altSpellings || [],
      borders: c.borders || [],
    }));

    this.cache = new Map();
  }

  /**
   * Get coordinates for a country (OFFLINE)
   * @param {string} countryName - Country name, capital, or ISO code
   * @returns {Object|null} Country data
   */
  country(countryName) {
    if (!countryName || typeof countryName !== "string") {
      return null;
    }

    const normalized = countryName.toLowerCase().trim();

    const country = this.countries.find((c) => {
      if (c.name.toLowerCase() === normalized) return true;
      if (c.code.toLowerCase() === normalized) return true;
      if (c.code3.toLowerCase() === normalized) return true;
      if (c.capital && c.capital.toLowerCase() === normalized) return true;
      if (c.altSpellings.some((alt) => alt.toLowerCase() === normalized))
        return true;
      return false;
    });

    if (!country) return null;

    return {
      name: country.name,
      officialName: country.officialName,
      lat: country.lat,
      lng: country.lng,
      capital: country.capital,
      code: country.code,
      code3: country.code3,
      region: country.region,
      subregion: country.subregion,
      flag: country.flag,
      area: country.area,
      population: country.population,
      languages: country.languages,
      currencies: country.currencies,
      borders: country.borders,
    };
  }

  /**
   * Get all countries
   * @returns {Array} Array of all countries
   */
  getAllCountries() {
    return this.countries.map((c) => ({
      name: c.name,
      code: c.code,
      lat: c.lat,
      lng: c.lng,
      capital: c.capital,
      flag: c.flag,
    }));
  }

  /**
   * Search countries by region
   * @param {string} region - Region name (e.g., 'Asia', 'Europe', 'Africa')
   * @returns {Array} Array of countries in that region
   */
  getByRegion(region) {
    if (!region || typeof region !== "string") {
      return [];
    }

    const normalized = region.toLowerCase();
    return this.countries
      .filter((c) => c.region.toLowerCase() === normalized)
      .map((c) => ({
        name: c.name,
        code: c.code,
        lat: c.lat,
        lng: c.lng,
        capital: c.capital,
        flag: c.flag,
      }));
  }

  /**
   * Get neighboring countries
   * @param {string} countryName - Country name or code
   * @returns {Array} Array of neighboring countries
   */
  getNeighbors(countryName) {
    const country = this.country(countryName);
    if (!country || !country.borders.length) return [];

    return country.borders
      .map((borderCode) => this.country(borderCode))
      .filter((c) => c !== null);
  }

  /**
   * Reverse geocoding - coordinates to location
   * @param {number} lat - Latitude
   * @param {number} lng - Longitude
   * @returns {Promise<Object>} Location data
   */
  async reverse(lat, lng) {
    if (typeof lat !== "number" || typeof lng !== "number") {
      throw new Error("Latitude and longitude must be numbers");
    }

    const cacheKey = `reverse:${lat},${lng}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`;
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "true-coord/1.0.0 (https://github.com/ChaudaryHammad/true-coord)",
        },
      });

      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status}`);
      }

      const data = await response.json();

      const result = {
        city:
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          null,
        country: data.address?.country || null,
        countryCode: data.address?.country_code
          ? data.address.country_code.toUpperCase()
          : null,
        state: data.address?.state || null,
        address: data.display_name || null,
        postcode: data.address?.postcode || null,
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (error) {
      throw new Error(`Reverse geocoding failed: ${error.message}`);
    }
  }

  /**
   * Forward geocoding - address to coordinates
   * @param {string} address - Address or place name
   * @returns {Promise<Object|null>} Coordinates and details
   */
  async geocode(address) {
    if (!address || typeof address !== "string") {
      throw new Error("Address must be a non-empty string");
    }

    const cacheKey = `geocode:${address}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}&limit=1`;
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "true-coord/1.0.0 (https://github.com/ChaudaryHammad/true-coord)",
        },
      });

      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.length === 0) {
        return null;
      }

      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        displayName: data[0].display_name,
        type: data[0].type,
        importance: data[0].importance,
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (error) {
      throw new Error(`Geocoding failed: ${error.message}`);
    }
  }

  /**
   * Calculate distance between two locations
   * @param {string|Object} from - Place name or {lat, lng}
   * @param {string|Object} to - Place name or {lat, lng}
   * @param {string} unit - 'km' or 'miles' (default: 'km')
   * @returns {Promise<number>} Distance as a number
   */
  async distance(from, to, unit = "km") {
    let fromCoords, toCoords;

    if (typeof from === "string") {
      const countryFrom = this.country(from);
      if (countryFrom) {
        fromCoords = { lat: countryFrom.lat, lng: countryFrom.lng };
      } else {
        const geocoded = await this.geocode(from);
        if (!geocoded) throw new Error(`Could not find location: ${from}`);
        fromCoords = { lat: geocoded.lat, lng: geocoded.lng };
      }
    } else {
      fromCoords = from;
    }

    // Handle to location
    if (typeof to === "string") {
      const countryTo = this.country(to);
      if (countryTo) {
        toCoords = { lat: countryTo.lat, lng: countryTo.lng };
      } else {
        const geocoded = await this.geocode(to);
        if (!geocoded) throw new Error(`Could not find location: ${to}`);
        toCoords = { lat: geocoded.lat, lng: geocoded.lng };
      }
    } else {
      toCoords = to;
    }

    const R = unit === "miles" ? 3959 : 6371;
    const dLat = this.toRad(toCoords.lat - fromCoords.lat);
    const dLng = this.toRad(toCoords.lng - fromCoords.lng);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(fromCoords.lat)) *
        Math.cos(this.toRad(toCoords.lat)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return Math.round(distance);
  }

  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  clearCache() {
    this.cache.clear();
  }
}

const trueCoord = new TrueCoord();

export default trueCoord;
export { TrueCoord };
