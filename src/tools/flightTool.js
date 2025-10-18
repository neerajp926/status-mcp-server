/**
 * Flight Information Tool - Flight details lookup
 * Provides flight information including schedules, routes, and durations
 */

export class FlightTool {
  constructor() {
    this.name = "getFlights";
    this.description = "Get flight information including schedules, routes, origins, destinations, and durations";
    this.inputSchema = {
      type: "object",
      properties: {
        flight_number: {
          type: "string",
          description: "Specific flight number to look up (e.g., 'AA1234'). If not provided, returns all flights."
        },
        origin: {
          type: "string",
          description: "Filter flights by origin airport code (e.g., 'JFK', 'LAX')"
        },
        destination: {
          type: "string",
          description: "Filter flights by destination airport code (e.g., 'LHR', 'NRT')"
        }
      }
    };

    // Hardcoded flight data
    this.flights = {
      "AA1234": {
        airline: "American Airlines",
        flight_number: "AA1234",
        origin: "JFK",
        origin_city: "New York",
        destination: "LAX",
        destination_city: "Los Angeles",
        departure_time: "08:30",
        arrival_time: "11:45",
        duration: "5h 15m",
        aircraft: "Boeing 737-800",
        status: "On Time"
      },
      "BA456": {
        airline: "British Airways",
        flight_number: "BA456",
        origin: "LHR",
        origin_city: "London",
        destination: "JFK",
        destination_city: "New York",
        departure_time: "14:20",
        arrival_time: "17:35",
        duration: "8h 15m",
        aircraft: "Boeing 777-300ER",
        status: "On Time"
      },
      "UA789": {
        airline: "United Airlines",
        flight_number: "UA789",
        origin: "SFO",
        origin_city: "San Francisco",
        destination: "NRT",
        destination_city: "Tokyo",
        departure_time: "11:00",
        arrival_time: "15:30+1",
        duration: "11h 30m",
        aircraft: "Boeing 787-9",
        status: "Delayed 30min"
      },
      "DL321": {
        airline: "Delta Air Lines",
        flight_number: "DL321",
        origin: "ATL",
        origin_city: "Atlanta",
        destination: "LHR",
        destination_city: "London",
        departure_time: "22:15",
        arrival_time: "12:45+1",
        duration: "8h 30m",
        aircraft: "Airbus A350-900",
        status: "On Time"
      },
      "EK203": {
        airline: "Emirates",
        flight_number: "EK203",
        origin: "DXB",
        origin_city: "Dubai",
        destination: "LAX",
        destination_city: "Los Angeles",
        departure_time: "03:35",
        arrival_time: "07:50",
        duration: "16h 15m",
        aircraft: "Airbus A380-800",
        status: "On Time"
      },
      "LH441": {
        airline: "Lufthansa",
        flight_number: "LH441",
        origin: "FRA",
        origin_city: "Frankfurt",
        destination: "LAX",
        destination_city: "Los Angeles",
        departure_time: "13:55",
        arrival_time: "17:20",
        duration: "11h 25m",
        aircraft: "Boeing 747-8",
        status: "On Time"
      },
      "SQ12": {
        airline: "Singapore Airlines",
        flight_number: "SQ12",
        origin: "SIN",
        origin_city: "Singapore",
        destination: "NRT",
        destination_city: "Tokyo",
        departure_time: "01:20",
        arrival_time: "09:25",
        duration: "7h 05m",
        aircraft: "Boeing 787-10",
        status: "On Time"
      },
      "QF94": {
        airline: "Qantas",
        flight_number: "QF94",
        origin: "LAX",
        origin_city: "Los Angeles",
        destination: "MEL",
        destination_city: "Melbourne",
        departure_time: "23:50",
        arrival_time: "09:30+2",
        duration: "15h 40m",
        aircraft: "Boeing 787-9",
        status: "On Time"
      }
    };
  }

  async execute(args = {}) {
    const { flight_number, origin, destination } = args;
    
    try {
      let results = [];
      
      // If specific flight number requested
      if (flight_number) {
        const flight = this.flights[flight_number.toUpperCase()];
        if (flight) {
          results = [flight];
        } else {
          return {
            content: [
              {
                type: "text",
                text: `Flight ${flight_number} not found. Available flights: ${Object.keys(this.flights).join(', ')}`
              }
            ]
          };
        }
      } else {
        // Get all flights and apply filters
        results = Object.values(this.flights);
        
        if (origin) {
          results = results.filter(flight => 
            flight.origin.toLowerCase() === origin.toLowerCase()
          );
        }
        
        if (destination) {
          results = results.filter(flight => 
            flight.destination.toLowerCase() === destination.toLowerCase()
          );
        }
      }

      if (results.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: "No flights found matching the specified criteria."
            }
          ]
        };
      }

      // Format results
      const formattedResults = {
        total_flights: results.length,
        flights: results.map(flight => ({
          flight_number: flight.flight_number,
          airline: flight.airline,
          route: `${flight.origin_city} (${flight.origin}) → ${flight.destination_city} (${flight.destination})`,
          schedule: {
            departure: flight.departure_time,
            arrival: flight.arrival_time,
            duration: flight.duration
          },
          aircraft: flight.aircraft,
          status: flight.status
        }))
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(formattedResults, null, 2)
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error retrieving flight information: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }

  getToolDefinition() {
    return {
      name: this.name,
      description: this.description,
      inputSchema: this.inputSchema
    };
  }
}