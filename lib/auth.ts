import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { account, session, user, verification } from "@/db/schema/auth";
import { gym, userRole, member, trainer } from "@/db/schema/gym";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        schema: {
            user: user,
            account: account,
            session: session,
            verification: verification,
        }
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
            },
            gymId: {
                type: "string",
                required: false,
            }
        }
    },
    account: {
        accountLinking: {
            enabled: false, // Disable account linking for simplicity
        },
    },
    socialProviders: {
        // Add social providers if needed in the future
        // google: { enabled: false },
        // facebook: { enabled: false },
    },
    // Custom hooks and callbacks
    hooks: {
        after: [
            {
                matcher(context) {
                    return context.path === "/sign-up";
                },
                handler: async (ctx) => {
                    // Create default role assignment after user signup
                    // This will be handled manually when user joins a gym
                }
            }
        ]
    }
});