import { Link } from 'react-router-dom';

export default function HealthcarePlatform() {
  return (
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden custom-scrollbar">
      {/* Top Navigation Bar */}
      <header className="w-full top-0 sticky z-50 bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)]">
        <nav className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                medical_services
              </span>
            </div>
            <span className="font-headline-md text-headline-md text-primary tracking-tight">MediGuide AI</span>
          </div>
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#features">
              Features
            </a>
            <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#about">
              About
            </a>
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" to="/login">
              Login
            </Link>
            <Link to="/login" className="bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-md">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative min-h-[795px] flex items-center hero-gradient overflow-hidden px-margin-mobile md:px-margin-desktop">
          {/* Background Decorative Elements */}
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-secondary-container opacity-20 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-primary-fixed opacity-30 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="max-w-container-max mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 py-12 md:py-20">
            {/* Text Content */}
            <div className="flex flex-col items-start space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary-container text-on-secondary-container rounded-full font-label-md text-caption">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                <span>AI-Powered Medical Guidance</span>
              </div>
              <h1 className="font-headline-xl text-[40px] md:text-headline-xl text-on-background max-w-[18ch]">
                Understand Your Health, <span className="text-primary">One Video at a Time.</span>
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-[50ch]">
                Simplifying complex medical information using advanced AI. Upload your reports or ask questions to receive clear, empathetic video explanations tailored for you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link to="/login" className="bg-primary text-on-primary h-[56px] px-8 rounded-full font-label-md text-label-md flex items-center justify-center gap-2 hover:shadow-lg active:scale-95 transition-all">
                  Get Started
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
                <a href="#features" className="border-2 border-primary text-primary bg-transparent h-[56px] px-8 rounded-full font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-surface-container-low transition-all">
                  Learn More
                </a>
              </div>
            </div>
            {/* Visual Content */}
            <div className="relative w-full aspect-square lg:aspect-video flex items-center justify-center">
              <div className="absolute inset-0 bg-white/40 rounded-[40px] blur-3xl transform rotate-3 scale-95"></div>
              <div className="relative w-full h-full rounded-[32px] overflow-hidden shadow-2xl border border-white/50 group">
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt="A clean, high-end healthcare illustration"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfdD3A_JkvIIK1yx9Dl9j-knxHgR_ImI97eElzzJWJNQx1XxnEnatsNre46coH5WuNCjmPaxlxcO7FiqqiDAG4L5qCvvVZ9lRlWRzM4u6GUBVsYFk_egmhvtfsHWAQ0MLMzCgBIEO3HGvuMG_FcBMDDu7L5XJKD-q0KWZLOAdJNhlvi_h635Cox4hBaqV4_gvQuiygEmIY0WR26A9T6ivEFVyC73fUc3F5SHBb3zAVhk5xRz9R40yO"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface max-w-container-max mx-auto" id="features">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-headline-lg text-headline-lg text-on-background">Healthcare Reimagined</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-[60ch] mx-auto">
              Our AI platform combines medical expertise with cutting-edge visual technology to bridge the gap between complex data and human understanding.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
            <div className="md:col-span-7 bg-primary-container p-8 md:p-12 rounded-[32px] text-on-primary-container relative overflow-hidden flex flex-col justify-end group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="relative z-10 space-y-4">
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  smart_display
                </span>
                <h3 className="font-headline-md text-headline-md">Personalized Video Synthesis</h3>
                <p className="font-body-md opacity-90 max-w-[40ch]">Transform dry lab results into engaging, easy-to-digest video explainers featuring specialized AI health coaches.</p>
              </div>
            </div>
            <div className="md:col-span-5 bg-secondary-container p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-secondary mb-6">
                <span className="material-symbols-outlined text-3xl">upload_file</span>
              </div>
              <div className="space-y-2">
                <h3 className="font-headline-md text-headline-md text-on-secondary-container">Instant Scanning</h3>
                <p className="font-body-md text-on-secondary-container opacity-80">Simply upload your PDF reports or photos of medical documents for immediate AI processing.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low pt-20 pb-margin-mobile md:pb-12 px-margin-mobile md:px-margin-desktop border-t border-outline-variant">
        <div className="max-w-container-max mx-auto text-center">
          <p className="font-caption text-on-surface-variant text-[11px] md:text-caption">
            © 2024 MediGuide AI. All medical information is generated by AI and should be reviewed with a qualified professional.
          </p>
        </div>
      </footer>
    </div>
  );
}
