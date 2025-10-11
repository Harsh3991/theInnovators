// Configuration constants - inline to avoid module resolution issues
const HUGGINGFACE_API_KEY = process.env.EXPO_PUBLIC_HUGGINGFACE_API_KEY || '';
const API_ENDPOINTS = {
  HUGGINGFACE_CHAT: 'https://router.huggingface.co/v1/chat/completions',
  HUGGINGFACE_MODEL: 'meta-llama/Meta-Llama-3-8B-Instruct'
};

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

class ChatbotService {
  private vehiclesData: any[] = [];
  private maintenanceData: any[] = [];
  private customerData: any[] = [];
  private securityLogs: any[] = [];
  private serviceCenters: any[] = [];
  private manufacturingDefects: any[] = [];

  constructor() {
    this.loadData();
  }

  private async loadData() {
    try {
      // Load all data files
      const [vehicles, maintenance, customers, security, serviceCenters, defects] = await Promise.all([
        import('../data/vehicles.json'),
        import('../data/maintenanceHistory.json'),
        import('../data/customerProfiles.json'),
        import('../data/securityLogs.json'),
        import('../data/serviceCenters.json'),
        import('../data/manufacturingDefects.json')
      ]);

      this.vehiclesData = vehicles.default || [];
      this.maintenanceData = maintenance.default || [];
      this.customerData = customers.default || [];
      this.securityLogs = security.default || [];
      this.serviceCenters = serviceCenters.default || [];
      this.manufacturingDefects = defects.default || [];

      console.log('Chatbot data loaded successfully');
    } catch (error) {
      console.error('Error loading chatbot data:', error);
    }
  }

  private generateContext(userMessage: string): string {
    const lowercaseMessage = userMessage.toLowerCase();
    let context = "You are an AI assistant for an automotive maintenance system. ";

    // Determine what data to include based on user query
    if (lowercaseMessage.includes('vehicle') || lowercaseMessage.includes('car') || lowercaseMessage.includes('maintenance')) {
      const vehicleSummary = this.vehiclesData.slice(0, 3).map(v => 
        `Vehicle ${v.id}: ${v.make} ${v.model} ${v.year}, Mileage: ${v.telematics?.mileage || 'N/A'}, Engine Temp: ${v.sensorData?.engineTemperature || 'N/A'}°F`
      ).join('; ');
      
      context += `Current vehicles in system: ${vehicleSummary}. `;
    }

    if (lowercaseMessage.includes('maintenance') || lowercaseMessage.includes('service')) {
      const recentMaintenance = this.maintenanceData.slice(0, 2).map(m =>
        `${m.vehicleId}: ${m.serviceType} service on ${new Date(m.serviceDate).toDateString()}, Cost: $${m.cost}`
      ).join('; ');
      
      context += `Recent maintenance: ${recentMaintenance}. `;
    }

    if (lowercaseMessage.includes('customer') || lowercaseMessage.includes('client')) {
      context += `Total customers: ${this.customerData.length}. `;
    }

    if (lowercaseMessage.includes('security') || lowercaseMessage.includes('alert')) {
      context += `Security logs available: ${this.securityLogs.length} entries. `;
    }

    if (lowercaseMessage.includes('service center') || lowercaseMessage.includes('location')) {
      context += `Service centers: ${this.serviceCenters.length} locations available. `;
    }

    return context;
  }

  async getAIResponse(userMessage: string): Promise<string> {
    if (!HUGGINGFACE_API_KEY || HUGGINGFACE_API_KEY.trim() === '') {
      return "Hello! I'm an AI assistant for the automotive maintenance system. Please configure your Hugging Face API key to enable AI responses.";
    }

    try {
      const context = this.generateContext(userMessage);
      
      const response = await fetch(API_ENDPOINTS.HUGGINGFACE_CHAT, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: API_ENDPOINTS.HUGGINGFACE_MODEL,
          messages: [
            {
              role: "system",
              content: context + "Provide helpful, concise responses about vehicle maintenance, diagnostics, and system information. If asked about specific data, provide relevant details from the system."
            },
            {
              role: "user",
              content: userMessage,
            },
          ],
          max_tokens: 200,
          temperature: 0.7,
          top_p: 0.9,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const aiResponse = data.choices[0].message.content.trim();
        
        if (!aiResponse || aiResponse.length < 3) {
          return "I'm here to help with your automotive maintenance questions! Could you please rephrase your question?";
        }
        
        return aiResponse;
      } else {
        return "I'm processing your message. Please try again!";
      }
    } catch (error) {
      console.error('Chatbot API Error:', error);
      
      // Provide fallback responses based on query type
      return this.getFallbackResponse(userMessage);
    }
  }

  private getFallbackResponse(userMessage: string): string {
    const lowercaseMessage = userMessage.toLowerCase();

    if (lowercaseMessage.includes('vehicle') || lowercaseMessage.includes('car')) {
      return `I can help you with vehicle information! We have ${this.vehiclesData.length} vehicles in our system. What specific information do you need?`;
    }

    if (lowercaseMessage.includes('maintenance') || lowercaseMessage.includes('service')) {
      return `Our maintenance system tracks ${this.maintenanceData.length} service records. I can help you with maintenance schedules, costs, and service history.`;
    }

    if (lowercaseMessage.includes('customer')) {
      return `We serve ${this.customerData.length} customers. I can help you with customer information and communication preferences.`;
    }

    if (lowercaseMessage.includes('security')) {
      return `I can help you with security monitoring. We have ${this.securityLogs.length} security log entries to analyze.`;
    }

    if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi')) {
      return "Hello! I'm your AI assistant for the automotive maintenance system. I can help you with vehicle diagnostics, maintenance schedules, customer information, and security monitoring. What would you like to know?";
    }

    return "I'm having trouble connecting to the AI service right now, but I'm here to help with vehicle maintenance, diagnostics, customer information, and security monitoring. Please try again or rephrase your question.";
  }

  // Method to get relevant data based on query
  getRelevantData(query: string): any {
    const lowercaseQuery = query.toLowerCase();
    
    if (lowercaseQuery.includes('vehicle')) {
      return { type: 'vehicles', data: this.vehiclesData.slice(0, 5) };
    }
    
    if (lowercaseQuery.includes('maintenance')) {
      return { type: 'maintenance', data: this.maintenanceData.slice(0, 5) };
    }
    
    if (lowercaseQuery.includes('customer')) {
      return { type: 'customers', data: this.customerData.slice(0, 5) };
    }
    
    if (lowercaseQuery.includes('security')) {
      return { type: 'security', data: this.securityLogs.slice(0, 5) };
    }
    
    return { type: 'general', data: [] };
  }
}

export const chatbotService = new ChatbotService();
export type { ChatMessage };
