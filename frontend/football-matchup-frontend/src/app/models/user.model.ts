export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  phoneNumber?: string;
  bio?: string;
  location?: string;
  profileImage?: string;
  roles: string[];
  createdAt: string;
  updatedAt: string;
  participatingMatchIds?: string[];
  organizedMatchIds?: string[];
}

export interface UserStats {
  totalMatches: number;
  organizedMatches: number;
  joinedMatches: number;
  completedMatches: number;
}

