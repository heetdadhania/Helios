import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Mail, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { HeliosLogo } from '@/components/HeliosLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LoginCredentials } from '@/types/auth';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid business email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setErrorMessage(null);
    try {
      const user = await login(data as LoginCredentials);
      
      // If user must change password, immediately navigate to /change-password
      if (user.must_change_password) {
        navigate('/change-password', { replace: true });
        return;
      }

      // Role-based redirect:
      // smb_owner -> /client/home
      // team_member -> /team/home
      // admin -> /admin/home
      const from = (location.state as any)?.from?.pathname;
      if (from && from !== '/login') {
        if (user.role === 'team_member' && from.startsWith('/admin')) {
          const adminOnlyPrefixes = ['/admin/team', '/admin/oversight', '/admin/tenant-health', '/admin/tenant-compare', '/admin/usage'];
          const isAdminOnly = adminOnlyPrefixes.some((p) => from.startsWith(p));
          navigate(isAdminOnly ? '/team/home' : from.replace(/^\/admin/, '/team'), { replace: true });
        } else if (user.role === 'admin' && from.startsWith('/team')) {
          navigate(from.replace(/^\/team/, '/admin'), { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else if (user.role === 'smb_owner') {
        navigate('/client/home', { replace: true });
      } else if (user.role === 'team_member') {
        navigate('/team/home', { replace: true });
      } else {
        navigate('/admin/home', { replace: true });
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.message;
      setErrorMessage(detail || 'Invalid email or password. Please verify your credentials.');
    }
  };

  const handleDemoFill = (email: string, password: string) => {
    setErrorMessage(null);
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-background text-foreground relative">
      {/* Top right theme toggle */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      {/* Main Split-Screen Card */}
      <div className="w-full max-w-4xl min-h-[540px] rounded-xl overflow-hidden border border-border flex flex-col md:flex-row bg-card">
        {/* Left Context Panel */}
        <div className="md:w-5/12 p-8 lg:p-10 flex flex-col justify-between bg-sidebar text-sidebar-foreground border-b md:border-b-0 md:border-r border-sidebar-border">
          <div>
            <HeliosLogo size={28} showWordmark={true} />

            <div className="mt-8">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-accent">
                Multi-Organization Data Platform
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight leading-snug text-foreground">
                Enterprise BI &amp; supply chain intelligence.
              </h2>
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                Structured data ingestion, schema verification, and Databricks-backed analytics scoped to your organization.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-sidebar-border space-y-3">
            <div className="flex items-start gap-2.5 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
              <div>
                <span className="font-medium text-foreground">Medallion ETL Pipeline</span>
                <p className="text-muted-foreground text-[11px] mt-0.5">
                  Bronze landing, Silver cleansing, and Gold dimensional rollups.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 shrink-0" />
              <div>
                <span className="font-medium text-foreground">Role-Based Access Control</span>
                <p className="text-muted-foreground text-[11px] mt-0.5">
                  Dedicated portals for Organization Owners, Operations Teams, and Admins.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:w-7/12 p-8 lg:p-10 flex flex-col justify-center bg-card text-card-foreground">
          <div className="w-full max-w-sm mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Login
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter your authorized organizational credentials.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-destructive text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    placeholder="name@company.com"
                    {...register('email')}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11px] text-destructive">{errors.email.message}</p>
                )}
              </div>

              {/* Password Field with inline Forgot password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-foreground">
                    Password
                  </label>
                  <a
                    href="#forgot-password"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Please contact your Helios administrator to reset your password.');
                    }}
                    className="text-[11px] font-medium text-chart-1 hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('password')}
                    className="w-full pl-9 pr-10 py-2 text-xs rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 rounded transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-[11px] text-destructive">{errors.password.message}</p>
                )}
              </div>

              {/* Remember me checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  id="rememberMe"
                  type="checkbox"
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded text-chart-1 focus:ring-ring/20 border-border bg-background"
                />
                <label
                  htmlFor="rememberMe"
                  className="text-xs text-muted-foreground select-none"
                >
                  Remember me
                </label>
              </div>

              {/* Full-width primary-accent-colored Login button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-lg bg-accent hover:opacity-90 active:opacity-80 text-accent-foreground font-semibold text-xs tracking-wide transition-all duration-150 flex items-center justify-center gap-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In to Helios</span>
                )}
              </button>
            </form>

            {/* Helper text below - NO public sign up link */}
            <div className="mt-6 pt-4 border-t border-border text-center">
              <p className="text-[11px] text-muted-foreground">
                Accounts are provisioned by organizational administrators only.
              </p>

              {/* Demo quick-fill links for rapid testing */}
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <span className="text-[10px] text-muted-foreground">
                  Quick-fill:
                </span>
                <button
                  type="button"
                  onClick={() => handleDemoFill('smb-owner-1@helios-test.dev', import.meta.env.VITE_TEST_ACCOUNT_PASSWORD || '')}
                  className="text-[10px] px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-accent hover:underline font-mono"
                >
                  Organization Owner
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('team-member-1@helios-test.dev', import.meta.env.VITE_TEST_ACCOUNT_PASSWORD || '')}
                  className="text-[10px] px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-purple-400 hover:underline font-mono"
                >
                  Team
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('admin@helios.io', import.meta.env.VITE_ADMIN_PASSWORD || '')}
                  className="text-[10px] px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-chart-1 hover:underline font-mono"
                >
                  Admin
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
