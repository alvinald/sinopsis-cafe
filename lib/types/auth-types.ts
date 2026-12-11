export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  jobTitle?: string;
  departmentId?: string;
  department?: string;
};

export type SessionData = {
  user: SessionUser;
  permissions: string[];
  mustChangePassword: boolean;
};
