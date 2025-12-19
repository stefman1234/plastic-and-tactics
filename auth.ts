import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { supabaseAdmin } from '@/lib/supabase';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.error('Missing credentials');
            return null;
          }

          console.log('Attempting login for:', credentials.email);

          // Get user from Supabase
          const { data: authUser, error: authError } = await supabaseAdmin.auth.signInWithPassword({
            email: credentials.email as string,
            password: credentials.password as string,
          });

          if (authError) {
            console.error('Supabase auth error:', authError);
            return null;
          }

          if (!authUser.user) {
            console.error('No user returned from Supabase');
            return null;
          }

          console.log('User authenticated, fetching profile:', authUser.user.id);

          // Get user profile
          const { data: profile, error: profileError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', authUser.user.id)
            .single();

          if (profileError) {
            console.error('Profile fetch error:', profileError);
            return null;
          }

          if (!profile) {
            console.error('No profile found for user');
            return null;
          }

          console.log('Login successful for:', profile.email);

          return {
            id: authUser.user.id,
            email: authUser.user.email!,
            name: profile.name,
            role: profile.role,
            avatar_url: profile.avatar_url,
          };
        } catch (error) {
          console.error('Authorization error:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.avatar_url = (user as any).avatar_url;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).avatar_url = token.avatar_url;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true,
});
