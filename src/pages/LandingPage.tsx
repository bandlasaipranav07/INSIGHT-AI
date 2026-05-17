import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { useAuth } from "@/context/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();
  const ctaPath = user ? "/dashboard" : "/upload";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />
        <Features />
        
        {/* CTA Footer */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 blur-[100px] rounded-full -translate-y-1/2" />
          <div className="container mx-auto px-6 text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Ready to unlock your data?</h2>
            <Link to={ctaPath}>
              <button type="button" className="bg-primary text-white font-bold px-10 py-4 rounded-full text-lg hover:scale-105 transition-transform shadow-xl shadow-primary/20">
                {user ? "Go to Dashboard" : "Get Started for Free"}
              </button>
            </Link>
          </div>
        </section>
      </main>
      
      <footer className="py-12 border-t border-border bg-white">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <span>InsightAI</span>
          </div>
          <div className="flex gap-8 text-sm text-muted-foreground font-medium">
            <button type="button" className="hover:text-primary">Privacy</button>
            <button type="button" className="hover:text-primary">Terms</button>
            <button type="button" className="hover:text-primary">Contact</button>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 InsightAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
