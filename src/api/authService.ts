import type { User, StorageType } from '../types/auth';
import type { UserRole } from '../routes/roles';
import { createJWT, parseJWT } from '../utils/jwtUtils';
import { persistToken, removeTokenFromStorage } from '../utils/storageUtils';

export const MOCK_USERS_DB: Record<string, { password: string; user: User }> = {
  'admin@system.com': {
    password: 'admin123',
    user: {
      id: 'usr_admin_001',
      username: 'admin',
      name: 'Sarah Connor',
      email: 'admin@system.com',
      role: 'Admin',
      avatar: '👑',
    },
  },
  'editor@system.com': {
    password: 'editor123',
    user: {
      id: 'usr_editor_002',
      username: 'editor',
      name: 'Alex Vance',
      email: 'editor@system.com',
      role: 'Editor',
      avatar: '✍️',
    },
  },
  'viewer@system.com': {
    password: 'viewer123',
    user: {
      id: 'usr_viewer_003',
      username: 'viewer',
      name: 'Sam Reader',
      email: 'viewer@system.com',
      role: 'Viewer',
      avatar: '👀',
    },
  },
};

export const authService = {
  login: async (email: string, pass: string, storage: StorageType = 'localStorage') => {
    await new Promise((r) => setTimeout(r, 200));

    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) {
      throw new Error('Please enter a valid email address.');
    }
    if (!pass || pass.trim().length === 0) {
      throw new Error('Please enter your password.');
    }

    const presetAccount = MOCK_USERS_DB[cleanEmail];
    let loggedInUser: User;

    if (presetAccount) {
      // Preset accounts check password
      if (presetAccount.password !== pass && pass !== '123456' && pass !== 'password') {
        throw new Error(`Invalid password for preset account. Hint: use password "${presetAccount.password}" or "123456"`);
      }
      loggedInUser = presetAccount.user;
    } else {
      // Dynamic User Account Creation for ANY custom email/password!
      const namePart = cleanEmail.split('@')[0] || 'User';
      const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

      let userRole: UserRole = 'Editor';
      if (cleanEmail.includes('admin')) userRole = 'Admin';
      else if (cleanEmail.includes('viewer')) userRole = 'Viewer';

      loggedInUser = {
        id: `usr_${Date.now().toString().slice(-6)}`,
        username: namePart.toLowerCase(),
        name: formattedName,
        email: cleanEmail,
        role: userRole,
        avatar: userRole === 'Admin' ? '👑' : userRole === 'Viewer' ? '👀' : '✍️',
      };
    }

    const token = createJWT(loggedInUser, 120);
    persistToken(token, storage);

    return { token, user: loggedInUser };
  },

  quickLogin: async (email: string, storage: StorageType = 'localStorage') => {
    const account = MOCK_USERS_DB[email.toLowerCase().trim()];
    if (!account) {
      // Fallback for any quick login email
      return authService.login(email, 'password', storage);
    }

    const token = createJWT(account.user, 120);
    persistToken(token, storage);
    return { token, user: account.user };
  },

  logout: async () => {
    removeTokenFromStorage();
  },

  validateCurrentToken: (token: string) => {
    const decoded = parseJWT(token);
    if (!decoded || decoded.isExpired) {
      removeTokenFromStorage();
      return null;
    }
    return decoded;
  },
};
