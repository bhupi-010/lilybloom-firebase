export interface User {
  id: string;
  name: string;
  role: string;
  avatar: string | null;
  email: string;
  phone?: string;
  user?: {
    id: string;
    name: string;
    role: string;
    avatar: string | null;
    email: string;
    phone?: string;
  };
}
