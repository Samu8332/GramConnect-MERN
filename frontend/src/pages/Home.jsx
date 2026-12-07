import { useLang } from "../context/LangContext";
import Navbar from "../components/Navbar";
import { HeroSection, ServicesSection, ComplaintSection, TrackSection, HowSection, AboutSection } from "../components/HomeSections";
import { Link } from "react-router-dom";
import "../styles/home.css";
// Public home page: hero, services, raise complaint, track complaint, how it works, about
export default function Home() {
  const { t } = useLang();
  return (
    <div className="home-root">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <ComplaintSection />
      <TrackSection />
      <HowSection />
      <AboutSection />
      <footer className="site-footer">
        <p>{t("footer_line")}</p>
        <p><Link to="/login">{t("login_nav")}</Link> · <Link to="/register">{t("register_nav")}</Link></p>
      </footer>
    </div>
  );
}
