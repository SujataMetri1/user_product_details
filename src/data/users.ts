export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  isActive: boolean;
  joinDate: string;
}

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    name: 'sameraa',
    email: 'sameraa@example.com',
    phone: '+1 (555) 234-5678',
    role: 'Senior Developer',
    avatar: 'https://i.pravatar.cc/150?img=1',
    isActive: true,
    joinDate: '2022-03-15',
  },
  {
    id: '2',
    name: 'Rani',
    email: 'rani@example.com',
    phone: '+1 (555) 345-6789',
    role: 'Product Manager',
    avatar: 'https://i.pravatar.cc/150?img=12',
    isActive: false,
    joinDate: '2021-07-22',
  },
  {
    id: '3',
    name: 'Simaa',
    email: 'simaa@example.com',
    phone: '+1 (555) 456-7890',
    role: 'UX Designer',
    avatar: 'https://i.pravatar.cc/150?img=5',
    isActive: true,
    joinDate: '2023-01-10',
  },
  {
    id: '4',
    name: 'xyz',
    email: 'xyz@example.com',
    phone: '+1 (555) 567-8901',
    role: 'Backend Engineer',
    avatar: 'https://i.pravatar.cc/150?img=67',
    isActive: true,
    joinDate: '2022-11-05',
  },
  {
    id: '5',
    name: 'yash',
    email: 'yash@example.com',
    phone: '+1 (555) 678-9012',
    role: 'QA Engineer',
    avatar: 'https://i.pravatar.cc/150?img=9',
    isActive: false,
    joinDate: '2023-04-18',
  },
  {
    id: '6',
    name: 'mno',
    email: 'mno@example.com',
    phone: '+1 (555) 789-0123',
    role: 'DevOps Engineer',
    avatar: 'https://i.pravatar.cc/150?img=61',
    isActive: true,
    joinDate: '2021-09-30',
  },
  {
    id: '7',
    name: 'Kimaa',
    email: 'kimaa@example.com',
    phone: '+1 (555) 890-1234',
    role: 'Data Analyst',
    avatar: 'https://i.pravatar.cc/150?img=16',
    isActive: true,
    joinDate: '2023-06-14',
  },
  {
    id: '8',
    name: 'ritaa',
    email: 'henry.park@example.com',
    phone: '+1 (555) 901-2345',
    role: 'Mobile Developer',
    avatar: 'https://i.pravatar.cc/150?img=68',
    isActive: false,
    joinDate: '2022-08-20',
  },
];
