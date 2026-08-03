import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, signup } from '../lib/api';

export default function LoginSignUp() {
  const [isLogin, setIsLogin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('mediguide-token');
    if (!token) return;

    void (async () => {
      try {
        const response = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data.user?.profileComplete) {
          navigate('/dashboard', { replace: true });
        } else {
          navigate('/complete-profile', { replace: true });
        }
      } catch {
        localStorage.removeItem('mediguide-token');
      }
    })();
  }, [navigate]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const response = await login(email, password);
        if (response.user?.profileComplete) {
          navigate('/dashboard', { replace: true });
          return;
        }
      } else {
        await signup(name, email, password);
      }
      navigate('/complete-profile', { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to complete request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const continueToNextStep = async () => {
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const response = await login('demo@mediguide.app', 'demo1234');
      if (response.user?.profileComplete) {
        navigate('/dashboard', { replace: true });
        return;
      }
      navigate('/complete-profile', { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to continue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col relative overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary-fixed rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondary-fixed-dim rounded-full blur-[100px]"></div>
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-margin-mobile md:px-margin-desktop py-stack-lg">
        <header className="mb-stack-lg text-center">
          <div className="inline-flex items-center justify-center p-3 bg-primary-container text-on-primary-container rounded-xl shadow-sm mb-4">
            <span className="material-symbols-outlined text-[32px]">health_metrics</span>
          </div>
          <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
            <Link to="/" className="hover:opacity-80 transition-opacity">
              MediGuide AI
            </Link>
          </h1>
          <p className="text-on-surface-variant font-body-lg mt-2 max-w-[400px]">
            Your empathetic companion for intelligent healthcare guidance.
          </p>
        </header>

        <div className="w-full max-w-[480px] glass-panel border border-outline-variant p-8 md:p-10 rounded-[32px] shadow-[0px_4px_12px_rgba(0,0,0,0.05)]">
          {isLogin ? (
            <section className="form-transition" id="login-section">
              <div className="mb-8">
                <h2 className="font-headline-lg text-headline-lg text-on-background">Welcome back</h2>
                <p className="text-on-surface-variant font-body-md mt-1">Please enter your details to sign in.</p>
              </div>
              <form className="space-y-6" onSubmit={handleFormSubmit}>
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface block px-1" htmlFor="login-email">
                    Email Address
                  </label>
                  <input
                    className="w-full h-[56px] px-4 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-body-md"
                    id="login-email"
                    placeholder="name@example.com"
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="font-label-md text-label-md text-on-surface" htmlFor="login-password">
                      Password
                    </label>
                    <a className="text-primary font-label-md hover:underline decoration-2 underline-offset-4" href="#">
                      Forgot Password?
                    </a>
                  </div>
                  <input
                    className="w-full h-[56px] px-4 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-body-md"
                    id="login-password"
                    placeholder="••••••••"
                    required
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                {errorMessage ? <p className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{errorMessage}</p> : null}
                <button disabled={isSubmitting} className="w-full h-[56px] bg-primary text-on-primary font-label-md rounded-full shadow-lg hover:shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70" type="submit">
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="relative my-8 flex items-center">
                <div className="flex-grow border-t border-outline-variant"></div>
                <span className="px-4 text-caption text-outline font-label-md bg-transparent">OR</span>
                <div className="flex-grow border-t border-outline-variant"></div>
              </div>

              <button type="button" onClick={continueToNextStep} className="w-full h-[56px] border border-outline-variant bg-white text-on-surface font-label-md rounded-full flex items-center justify-center gap-3 hover:bg-surface-container-low transition-colors active:scale-[0.98]">
                <div className="w-6 h-6 flex items-center justify-center">
                  <svg height="20" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                  </svg>
                </div>
                Sign in with Google
              </button>

              <p className="text-center mt-8 text-on-surface-variant font-body-md">
                Don't have an account?{' '}
                <button className="text-primary font-bold hover:underline decoration-2 underline-offset-4" onClick={() => setIsLogin(false)}>
                  Sign Up
                </button>
              </p>
            </section>
          ) : (
            <section className="form-transition" id="signup-section">
              <div className="mb-8">
                <h2 className="font-headline-lg text-headline-lg text-on-background">Create an account</h2>
                <p className="text-on-surface-variant font-body-md mt-1">Start your intelligent health journey today.</p>
              </div>
              <form className="space-y-5" onSubmit={handleFormSubmit}>
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface block px-1" htmlFor="signup-name">
                    Full Name
                  </label>
                  <input className="w-full h-[56px] px-4 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-body-md" id="signup-name" placeholder="John Doe" required type="text" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface block px-1" htmlFor="signup-email">
                    Email Address
                  </label>
                  <input className="w-full h-[56px] px-4 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-body-md" id="signup-email" placeholder="name@example.com" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface block px-1" htmlFor="signup-password">
                    Create Password
                  </label>
                  <input className="w-full h-[56px] px-4 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-body-md" id="signup-password" placeholder="Min. 8 characters" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
                </div>
                <div className="flex items-start gap-3 px-1 py-2">
                  <input className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" id="terms" required type="checkbox" />
                  <label className="text-caption text-on-surface-variant" htmlFor="terms">
                    I agree to the{' '}
                    <a className="text-primary underline" href="#">Terms of Service</a>{' '}
                    and{' '}
                    <a className="text-primary underline" href="#">Privacy Policy</a>.
                  </label>
                </div>
                {errorMessage ? <p className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{errorMessage}</p> : null}
                <button disabled={isSubmitting} className="w-full h-[56px] bg-primary text-on-primary font-label-md rounded-full shadow-lg hover:shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70" type="submit">
                  {isSubmitting ? 'Creating account...' : 'Create Account'}
                </button>
              </form>

              <div className="relative my-6 flex items-center">
                <div className="flex-grow border-t border-outline-variant"></div>
                <span className="px-4 text-caption text-outline font-label-md bg-transparent">OR</span>
                <div className="flex-grow border-t border-outline-variant"></div>
              </div>

              <button type="button" onClick={continueToNextStep} className="w-full h-[56px] border border-outline-variant bg-white text-on-surface font-label-md rounded-full flex items-center justify-center gap-3 hover:bg-surface-container-low transition-colors active:scale-[0.98]">
                <div className="w-6 h-6 flex items-center justify-center">
                  <svg height="20" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                  </svg>
                </div>
                Sign up with Google
              </button>

              <p className="text-center mt-8 text-on-surface-variant font-body-md">
                Already have an account?{' '}
                <button className="text-primary font-bold hover:underline decoration-2 underline-offset-4" onClick={() => setIsLogin(true)}>
                  Sign In
                </button>
              </p>
            </section>
          )}
        </div>

        <footer className="mt-stack-lg flex flex-col items-center gap-6">
          <div className="flex items-center gap-8 opacity-60">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">verified_user</span>
              <span className="text-caption font-label-md">HIPAA Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">encrypted</span>
              <span className="text-caption font-label-md">256-bit Encryption</span>
            </div>
          </div>
          <nav className="flex gap-6 text-caption text-on-surface-variant font-label-md">
            <a className="hover:text-primary transition-colors" href="#">Privacy</a>
            <a className="hover:text-primary transition-colors" href="#">Terms</a>
            <a className="hover:text-primary transition-colors" href="#">Support</a>
          </nav>
        </footer>
      </main>

      <div className="fixed bottom-10 left-10 hidden lg:block opacity-10 pointer-events-none">
        <div className="relative w-48 h-48 border-[12px] border-primary rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-[100px] text-primary">stethoscope</span>
        </div>
      </div>
      <div className="fixed top-10 right-10 hidden lg:block opacity-10 pointer-events-none">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <span className="material-symbols-outlined text-[120px] text-secondary">medical_services</span>
        </div>
      </div>
    </div>
  );
}
