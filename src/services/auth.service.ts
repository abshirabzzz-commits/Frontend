import { apiClient } from '@/utils/api';
import storage, { User } from '@/utils/storage';

class AuthService {
    /**
     * Fetch the fully populated user profile for the currently authenticated user.
     */
    async fetchUserProfile(): Promise<User> {
        try {
            const response: any = await apiClient.get('/me/');
            const mappedUser: User = {
                id: '1', // backend doesn't return ID in profile serializer yet, but that's okay for now
                name: response.username,
                email: response.email,
                fullName: response.full_name,
                role: response.role,
                skills: response.skills,
                resume: response.resume,
                companyName: response.company_name,
                companyLogo: response.company_logo,
                companyWebsite: response.company_website,
                companyLocation: response.company_location,
                education: response.education,
                experience: response.experience,
                about: response.about,
                phone: response.phone
            };

            // Actively hydrate local storage profiles so components relying on cache instantly render server data
            storage.setItem('rs_profile', {
                fullName: response.full_name || response.username,
                email: response.email,
                phone: response.phone || '',
                education: response.education || '',
                experience: response.experience || '',
                about: response.about || ''
            });
            storage.setItem('rs_skills', response.skills ? response.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : []);

            return mappedUser;
        } catch (error) {
            console.error("[AuthService] Failed to fetch user profile", error);
            throw error;
        }
    }

    /**
     * Authenticate a user with email and password, store tokens, and return their profile.
     */
    async login(email: string, password: string): Promise<User> {
        const response: any = await apiClient.post('/token/', { username: email, password });
        const { access, refresh } = response;

        // Save tokens securely in browser storage
        storage.setToken(access);
        if (refresh) {
            storage.setRefreshToken(refresh);
        }

        // Fetch and return the fully populated user profile
        return await this.fetchUserProfile();
    }

    /**
     * Register a new user, and automatically log them in upon success.
     */
    async register(name: string, email: string, password: string, role: string): Promise<User> {
        // Register the user
        await apiClient.post('/register/', { username: email, password, email, role });

        // Auto login after successful registration
        return await this.login(email, password);
    }

    /**
     * Clear all authentication data from the client.
     */
    logout(): void {
        storage.clearAuth();
    }
}

export const authService = new AuthService();
export default AuthService;
