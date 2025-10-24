import { Clerk } from '@clerk/nextjs/server';

export const clerkClient = Clerk({
  secretKey: process.env.CLERK_SECRET_KEY,
});

export const createClerkClient = () => {
  return clerkClient;
};