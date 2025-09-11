// Service Layer - handles business logic and API communication
// Does NOT import prisma - only calls APIs

export interface WriteFormData {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  tags: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export class WriteService {
  static async getFormData(): Promise<WriteFormData> {
    try {
      const response = await fetch('/api/posts/form-data', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch form data');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch form data:', error);
      return { categories: [], tags: [] };
    }
  }
}