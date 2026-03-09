import { CommonDataSource } from '../config/database';
import { User } from '../entities/common/User';
import { hashPassword, comparePassword } from '../utils/password';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt';
import { RegisterInput, LoginInput } from '../validators/auth.validator';

export class AuthService {
    private userRepo = CommonDataSource.getRepository(User);

    async register(input: RegisterInput) {
        // Check if user exists
        const existingUser = await this.userRepo.findOne({
            where: { email: input.email },
        });

        if (existingUser) {
            throw { statusCode: 409, message: 'User with this email already exists' };
        }

        // Hash password
        const hashedPassword = await hashPassword(input.password);

        // Create user
        const user = this.userRepo.create({
            name: input.name,
            email: input.email,
            password: hashedPassword,
        });

        await this.userRepo.save(user);

        // Generate tokens
        const tokens = generateTokenPair({ id: user.id, email: user.email });

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isSuperAdmin: user.isSuperAdmin,
                createdAt: user.createdAt,
            },
            ...tokens,
        };
    }

    async login(input: LoginInput) {
        // Find user with password (excluded by default)
        const user = await this.userRepo
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email: input.email })
            .getOne();

        if (!user) {
            throw { statusCode: 401, message: 'Invalid email or password' };
        }

        if (!user.isActive) {
            throw { statusCode: 403, message: 'Account is deactivated' };
        }

        // Verify password
        const isPasswordValid = await comparePassword(input.password, user.password);

        if (!isPasswordValid) {
            throw { statusCode: 401, message: 'Invalid email or password' };
        }

        // Generate tokens
        const tokens = generateTokenPair({ id: user.id, email: user.email });

        // Fetch user's tenant memberships
        const userWithTenants = await this.userRepo.findOne({
            where: { id: user.id },
            relations: ['tenantUsers', 'tenantUsers.tenant', 'tenantUsers.role'],
        });

        const tenants =
            userWithTenants?.tenantUsers
                ?.filter((tu) => tu.isActive)
                .map((tu) => ({
                    tenantId: tu.tenant.id,
                    tenantName: tu.tenant.name,
                    tenantSlug: tu.tenant.slug,
                    role: tu.role.name,
                })) || [];

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isSuperAdmin: user.isSuperAdmin,
            },
            tenants,
            ...tokens,
        };
    }

    async refreshToken(refreshToken: string) {
        try {
            const decoded = verifyRefreshToken(refreshToken);

            const user = await this.userRepo.findOne({
                where: { id: decoded.id, isActive: true },
            });

            if (!user) {
                throw { statusCode: 401, message: 'User not found or inactive' };
            }

            const tokens = generateTokenPair({ id: user.id, email: user.email });

            return {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
                ...tokens,
            };
        } catch (error: any) {
            if (error.statusCode) throw error;
            throw { statusCode: 401, message: 'Invalid refresh token' };
        }
    }

    async getProfile(userId: string) {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['tenantUsers', 'tenantUsers.tenant', 'tenantUsers.role'],
        });

        if (!user) {
            throw { statusCode: 404, message: 'User not found' };
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            isSuperAdmin: user.isSuperAdmin,
            isActive: user.isActive,
            tenants:
                user.tenantUsers
                    ?.filter((tu) => tu.isActive)
                    .map((tu) => ({
                        tenantId: tu.tenant.id,
                        tenantName: tu.tenant.name,
                        tenantSlug: tu.tenant.slug,
                        role: tu.role.name,
                    })) || [],
            createdAt: user.createdAt,
        };
    }
}
