import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthResponse, LoginCredentials, SignupData, User, UserRole } from '../types';

// Mock authentication service - In production, this would connect to a real backend
class AuthService {
  private readonly STORAGE_KEYS = {
    USER: 'auth_user',
    TOKEN: 'auth_token',
  };

  // Mock users database - In production, this would be handled by backend
  private mockUsers: User[] = [
    {
      id: '1',
      email: 'admin@motosphere.com',
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      organizationId: 'org-1',
      createdAt: new Date('2024-01-01'),
      lastLogin: new Date(),
      isEmailVerified: true,
      preferences: {
        theme: 'auto',
        notifications: {
          email: true,
          push: true,
          maintenanceAlerts: true,
          securityAlerts: true,
          performanceReports: true,
        },
        language: 'en',
        timezone: 'UTC',
      },
    },
    {
      id: '2',
      email: 'manager@motosphere.com',
      firstName: 'Fleet',
      lastName: 'Manager',
      role: UserRole.MANAGER,
      organizationId: 'org-1',
      createdAt: new Date('2024-01-15'),
      lastLogin: new Date(),
      isEmailVerified: true,
      preferences: {
        theme: 'light',
        notifications: {
          email: true,
          push: true,
          maintenanceAlerts: true,
          securityAlerts: false,
          performanceReports: true,
        },
        language: 'en',
        timezone: 'UTC',
      },
    },
  ];

  // Mock passwords - In production, passwords would be hashed and stored securely
  private mockPasswords: { [email: string]: string } = {
    'admin@motosphere.com': 'admin123',
    'manager@motosphere.com': 'manager123',
  };

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Simulate API delay
      await this.delay(1000);

      const { email, password } = credentials;

      // Validate input
      if (!email || !password) {
        return {
          success: false,
          error: 'Email and password are required',
        };
      }

      // Check if it's an admin/manager login first
      let user = this.mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (user) {
        // Verify password for predefined users
        const expectedPassword = this.mockPasswords[user.email];
        if (expectedPassword && password !== expectedPassword) {
          return {
            success: false,
            error: 'Invalid credentials',
          };
        }
      } else {
        // Create a new user role for any other email
        user = {
          id: Date.now().toString(),
          email: email.toLowerCase(),
          firstName: 'Demo',
          lastName: 'User',
          role: UserRole.USER,
          createdAt: new Date(),
          lastLogin: new Date(),
          isEmailVerified: true,
          preferences: {
            theme: 'auto',
            notifications: {
              email: true,
              push: true,
              maintenanceAlerts: true,
              securityAlerts: true,
              performanceReports: true,
            },
            language: 'en',
            timezone: 'UTC',
          },
        };
        
        // Add to mock database
        this.mockUsers.push(user);
        this.mockPasswords[email.toLowerCase()] = password;
      }

      // Generate mock token
      const token = this.generateToken(user);

      // Update last login
      user.lastLogin = new Date();

      // Store in local storage (in production, use secure storage)
      this.storeUserData(user, token);

      return {
        success: true,
        user,
        token,
        message: 'Login successful',
      };
    } catch (error) {
      return {
        success: false,
        error: 'An error occurred during login',
      };
    }
  }

  async signup(signupData: SignupData): Promise<AuthResponse> {
    try {
      // Simulate API delay
      await this.delay(1500);

      const { email, password, confirmPassword, firstName, lastName, role, organizationId } = signupData;

      // Validate input
      if (!email || !password || !firstName || !lastName) {
        return {
          success: false,
          error: 'All fields are required',
        };
      }

      if (password !== confirmPassword) {
        return {
          success: false,
          error: 'Passwords do not match',
        };
      }

      if (password.length < 6) {
        return {
          success: false,
          error: 'Password must be at least 6 characters long',
        };
      }

      // Check if user already exists
      const existingUser = this.mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        return {
          success: false,
          error: 'User with this email already exists',
        };
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        email: email.toLowerCase(),
        firstName,
        lastName,
        role: role || UserRole.USER,
        organizationId,
        createdAt: new Date(),
        lastLogin: new Date(),
        isEmailVerified: false,
        preferences: {
          theme: 'auto',
          notifications: {
            email: true,
            push: true,
            maintenanceAlerts: true,
            securityAlerts: true,
            performanceReports: true,
          },
          language: 'en',
          timezone: 'UTC',
        },
      };

      // Add to mock database
      this.mockUsers.push(newUser);
      this.mockPasswords[email.toLowerCase()] = password;

      // Generate token
      const token = this.generateToken(newUser);

      // Store in local storage
      this.storeUserData(newUser, token);

      return {
        success: true,
        user: newUser,
        token,
        message: 'Account created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: 'An error occurred during signup',
      };
    }
  }

  async logout(): Promise<void> {
    try {
      // Clear stored data
      await this.clearUserData();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const userData = await this.getStoredUserData();
      return userData?.user || null;
    } catch (error) {
      return null;
    }
  }

  async getToken(): Promise<string | null> {
    try {
      const userData = await this.getStoredUserData();
      return userData?.token || null;
    } catch (error) {
      return null;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getToken();
      return !!token;
    } catch (error) {
      return false;
    }
  }

  // Private helper methods
  private generateToken(user: User): string {
    // In production, use a proper JWT library
    return `mock_token_${user.id}_${Date.now()}`;
  }

  private async storeUserData(user: User, token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(user));
      await AsyncStorage.setItem(this.STORAGE_KEYS.TOKEN, token);
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  }

  private async getStoredUserData(): Promise<{ user: User; token: string } | null> {
    try {
      const userStr = await AsyncStorage.getItem(this.STORAGE_KEYS.USER);
      const token = await AsyncStorage.getItem(this.STORAGE_KEYS.TOKEN);
      
      if (userStr && token) {
        return {
          user: JSON.parse(userStr),
          token,
        };
      }
    } catch (error) {
      console.error('Error getting stored user data:', error);
    }
    return null;
  }

  private async clearUserData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEYS.USER);
      await AsyncStorage.removeItem(this.STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const authService = new AuthService();