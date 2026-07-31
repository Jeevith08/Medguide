import { Link } from 'react-router-dom';

export default function LandingPage() {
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
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" to="/platform">
              Platform
            </Link>
            <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#features">
              Features
            </a>
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" to="/login">
              Login
            </Link>
            <Link to="/login" className="bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-md">
              Get Started
            </Link>
          </div>
          {/* Mobile Menu Toggle */}
          <button className="md:hidden text-on-surface-variant p-2">
            <span className="material-symbols-outlined">menu</span>
          </button>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center hero-gradient overflow-hidden px-margin-mobile md:px-margin-desktop transition-all duration-1000 ease-out">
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
                <Link to="/platform" className="border-2 border-primary text-primary bg-transparent h-[56px] px-8 rounded-full font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-surface-container-low transition-all">
                  Explore Platform
                </Link>
              </div>
              {/* Trust Metrics */}
              <div className="flex items-center gap-6 pt-4 border-t border-outline-variant w-full">
                <div>
                  <p className="font-headline-md text-headline-md text-primary">50k+</p>
                  <p className="font-caption text-caption text-on-surface-variant">Active Users</p>
                </div>
                <div className="w-px h-10 bg-outline-variant"></div>
                <div>
                  <p className="font-headline-md text-headline-md text-primary">99%</p>
                  <p className="font-caption text-caption text-on-surface-variant">Accuracy Rate</p>
                </div>
                <div className="w-px h-10 bg-outline-variant"></div>
                <div>
                  <p className="font-headline-md text-headline-md text-primary">24/7</p>
                  <p className="font-caption text-caption text-on-surface-variant">AI Support</p>
                </div>
              </div>
            </div>
            {/* Visual Content */}
            <div className="relative w-full aspect-square lg:aspect-video flex items-center justify-center">
              <div className="absolute inset-0 bg-white/40 rounded-[40px] blur-3xl transform rotate-3 scale-95"></div>
              <div className="relative w-full h-full rounded-[32px] overflow-hidden shadow-2xl border border-white/50 group">
                <img 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  alt="A clean, high-end healthcare illustration for a medical AI platform" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfdD3A_JkvIIK1yx9Dl9j-knxHgR_ImI97eElzzJWJNQx1XxnEnatsNre46coH5WuNCjmPaxlxcO7FiqqiDAG4L5qCvvVZ9lRlWRzM4u6GUBVsYFk_egmhvtfsHWAQ0MLMzCgBIEO3HGvuMG_FcBMDDu7L5XJKD-q0KWZLOAdJNhlvi_h635Cox4hBaqV4_gvQuiygEmIY0WR26A9T6ivEFVyC73fUc3F5SHBb3zAVhk5xRz9R40yO"
                />
                {/* Floating Glass Cards */}
                <div className="absolute top-8 left-8 glass-card p-4 rounded-2xl shadow-lg border border-white/40 flex items-center gap-4 animate-bounce" style={{ animationDuration: '4s' }}>
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-white">
                    <span className="material-symbols-outlined">videocam</span>
                  </div>
                  <div>
                    <p className="font-label-md text-caption text-on-surface">AI Explanation</p>
                    <p className="font-caption text-[10px] text-on-surface-variant">Generating personalized video...</p>
                  </div>
                </div>
                <div className="absolute bottom-8 right-8 glass-card p-4 rounded-2xl shadow-lg border border-white/40 flex flex-col gap-2 animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">favorite</span>
                    <span className="font-label-md text-caption text-on-surface">Health Score</span>
                  </div>
                  <div className="w-32 h-2 bg-surface-container-high rounded-full overflow-hidden">
                    <div className="w-[85%] h-full bg-secondary"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Features */}
        <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface max-w-container-max mx-auto transition-all duration-1000 ease-out" id="features">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-headline-lg text-headline-lg text-on-background">Healthcare Reimagined</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-[60ch] mx-auto">
              Our AI platform combines medical expertise with cutting-edge visual technology to bridge the gap between complex data and human understanding.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
            {/* Main Feature Card */}
            <div className="md:col-span-7 bg-primary-container p-8 md:p-12 rounded-[32px] text-on-primary-container relative overflow-hidden flex flex-col justify-end group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="relative z-10 space-y-4">
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  smart_display
                </span>
                <h3 className="font-headline-md text-headline-md">Personalized Video Synthesis</h3>
                <p className="font-body-md opacity-90 max-w-[40ch]">Transform dry lab results into engaging, easy-to-digest video explainers featuring specialized AI health coaches.</p>
                <button className="mt-4 flex items-center gap-2 font-label-md hover:underline">
                  See it in action <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
            {/* Secondary Feature 1 */}
            <div className="md:col-span-5 bg-secondary-container p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-secondary mb-6">
                <span className="material-symbols-outlined text-3xl">upload_file</span>
              </div>
              <div className="space-y-2">
                <h3 className="font-headline-md text-headline-md text-on-secondary-container">Instant Scanning</h3>
                <p className="font-body-md text-on-secondary-container opacity-80">Simply upload your PDF reports or photos of medical documents for immediate AI processing.</p>
              </div>
            </div>
            {/* Secondary Feature 2 */}
            <div className="md:col-span-4 bg-surface-container-high p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow border border-outline-variant/30">
              <span className="material-symbols-outlined text-3xl text-primary">security</span>
              <div className="mt-8 space-y-2">
                <h3 className="font-label-md text-[18px] text-on-surface">Bank-Grade Privacy</h3>
                <p className="font-caption text-on-surface-variant">HIPAA-compliant data encryption ensures your health records stay between you and your AI.</p>
              </div>
            </div>
            {/* Secondary Feature 3 */}
            <div className="md:col-span-4 bg-surface-container-highest p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow border border-outline-variant/30">
              <span className="material-symbols-outlined text-3xl text-secondary">forum</span>
              <div className="mt-8 space-y-2">
                <h3 className="font-label-md text-[18px] text-on-surface">Interactive Q&amp;A</h3>
                <p className="font-caption text-on-surface-variant">Ask follow-up questions directly to your video guide for deeper clarification in real-time.</p>
              </div>
            </div>
            {/* Secondary Feature 4 */}
            <div className="md:col-span-4 bg-primary-fixed p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow">
              <span className="material-symbols-outlined text-3xl text-on-primary-fixed-variant">groups</span>
              <div className="mt-8 space-y-2">
                <h3 className="font-label-md text-[18px] text-on-primary-fixed-variant">Share with Doctors</h3>
                <p className="font-caption text-on-primary-fixed-variant opacity-80">Easily export summaries to share with your primary care physician during consultations.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section with Animated Background Logic */}
        <section className="py-20 px-margin-mobile md:px-margin-desktop relative transition-all duration-1000 ease-out">
          <div className="max-w-container-max mx-auto bg-on-background rounded-[40px] p-8 md:p-20 relative overflow-hidden text-center text-white">
            <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: 'radial-gradient(circle at 10% 10%, #0070eb 0%, transparent 50%), radial-gradient(circle at 90% 90%, #006b5f 0%, transparent 50%)' }}></div>
            <div className="relative z-10 max-w-[800px] mx-auto space-y-10">
              <h2 className="font-headline-xl text-[36px] md:text-headline-xl">Start Your Health Journey Today</h2>
              <p className="font-body-lg opacity-80">Join over 50,000 patients and medical professionals who are simplifying health literacy with MediGuide AI. No credit card required to start.</p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <Link to="/login" className="bg-primary-container text-on-primary-container h-[64px] px-10 rounded-full font-label-md text-[18px] hover:scale-105 transition-transform active:scale-95 w-full sm:w-auto flex items-center justify-center">
                  Create Free Account
                </Link>
                <Link to="/platform" className="bg-white/10 backdrop-blur-md text-white border border-white/20 h-[64px] px-10 rounded-full font-label-md text-[18px] hover:bg-white/20 transition-all w-full sm:w-auto flex items-center justify-center">
                  View Platform
                </Link>
              </div>
              <p className="font-caption opacity-60">Highly encrypted. Your data privacy is our #1 priority.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low pt-20 pb-margin-mobile md:pb-12 px-margin-mobile md:px-margin-desktop border-t border-outline-variant">
        <div className="max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-on-primary">
                <span className="material-symbols-outlined text-[20px]">medical_services</span>
              </div>
              <span className="font-headline-md text-[20px] text-primary tracking-tight">MediGuide AI</span>
            </div>
            <p className="font-caption text-on-surface-variant">Empowering patients through AI-driven visual health education and empathetic communication.</p>
            <div className="flex gap-4">
              <a className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface hover:bg-primary hover:text-on-primary transition-all" href="#">
                <span className="material-symbols-outlined text-[20px]">public</span>
              </a>
              <a className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface hover:bg-primary hover:text-on-primary transition-all" href="#">
                <span className="material-symbols-outlined text-[20px]">share</span>
              </a>
            </div>
          </div>
          <div>
            <h4 className="font-label-md text-on-surface mb-6">Product</h4>
            <ul className="space-y-4 font-caption text-on-surface-variant">
              <li><a className="hover:text-primary transition-colors" href="#">Video Explainer</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Report Scanner</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">AI Health Coach</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Pricing Plans</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-label-md text-on-surface mb-6">Company</h4>
            <ul className="space-y-4 font-caption text-on-surface-variant">
              <li><a className="hover:text-primary transition-colors" href="#">About Us</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Research &amp; Accuracy</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Contact Support</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-label-md text-on-surface mb-6">Stay Updated</h4>
            <p className="font-caption text-on-surface-variant mb-4">Latest medical insights delivered to your inbox.</p>
            <form className="flex flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
              <input className="bg-white border border-outline-variant rounded-xl h-12 px-4 focus:ring-primary focus:border-primary focus:outline-none" placeholder="Enter your email" type="email" />
              <button className="bg-primary text-on-primary h-12 rounded-xl font-label-md">Subscribe</button>
            </form>
          </div>
        </div>
        <div className="max-w-container-max mx-auto pt-8 border-t border-outline-variant flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-caption text-on-surface-variant text-[11px] md:text-caption">© 2024 MediGuide AI. All medical information is generated by AI and should be reviewed with a qualified professional.</p>
          <div className="flex gap-6 font-caption text-on-surface-variant text-[11px] md:text-caption">
            <a className="hover:underline" href="#">Terms of Service</a>
            <a className="hover:underline" href="#">HIPAA Compliance</a>
            <a className="hover:underline" href="#">Cookie Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
