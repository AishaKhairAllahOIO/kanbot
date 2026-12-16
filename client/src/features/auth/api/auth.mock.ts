import { ApiError } from "@/shared/api/errors";
import { mockUser } from "@/shared/api/mockDatabase";
import { useAuthStore } from "@/features/auth/store/auth.store";
import type {
  AuthResponse,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  User,
} from "@/shared/types/api";

const demoPassword = "123456789";
const users = new Map<string, { user: User; password: string }>([
  [mockUser.email, { user: mockUser, password: demoPassword }],
]);
const usersByToken = new Map<string, User>();

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));

export const authMock = {
  async register(values: RegisterRequest): Promise<AuthResponse> {
    await wait();
    const email = values.email.trim().toLowerCase();
    if (users.has(email)) {
      throw new ApiError(409, "CONFLICT", "An account with this email already exists.", [
        { path: "email", message: "An account with this email already exists." },
      ]);
    }
    const user: User = {
      id: `mock-user-${Date.now()}`,
      name: values.name.trim(),
      email,
      createdAt: new Date().toISOString(),
    };
    users.set(email, { user, password: values.password });
    const token = `mock-token-${user.id}`;
    usersByToken.set(token, user);
    return { token, user };
  },

  async login(values: LoginRequest): Promise<AuthResponse> {
    await wait();
    const record = users.get(values.email.trim().toLowerCase());
    if (!record || record.password !== values.password) {
      throw new ApiError(401, "UNAUTHORIZED", "Incorrect email or password.");
    }
    const token = `mock-token-${record.user.id}`;
    usersByToken.set(token, record.user);
    return { token, user: record.user };
  },

  async me(): Promise<MeResponse> {
    await wait();
    const token = useAuthStore.getState().token;
    const user = token
      ? usersByToken.get(token) ??
        (token === `mock-token-${mockUser.id}` ? mockUser : undefined)
      : undefined;
    if (!user) {
      useAuthStore.getState().expireSession();
      throw new ApiError(401, "UNAUTHORIZED", "Your session has expired.");
    }
    return { user };
  },
};

export const MOCK_LOGIN_CREDENTIALS = {
  email: mockUser.email,
  password: demoPassword,
} as const;
