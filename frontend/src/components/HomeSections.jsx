// Generated from the original GramConnect home page (index.html) - same design, now React.
// Text uses L("English", "Telugu") so the language switch works everywhere.
import { useLang } from "../context/LangContext";
import ComplaintForm from "./ComplaintForm";
import TrackBox from "./TrackBox";

export function HeroSection() {
  const { L } = useLang();
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="tag">
          <i className="fa-solid fa-circle-check"></i>
          <span>{L("SMART VILLAGE INITIATIVE", "స్మార్ట్ గ్రామ కార్యక్రమం")}</span>
        </span>
        <h1>
          <span>{L("Your Village.", "మీ గ్రామం.")}</span>
          <br />
          <span>{L("Your Voice.", "మీ గొంతు.")}</span>
          <br />
          <span>{L("Our Responsibility.", "మా బాధ్యత.")}</span>
        </h1>
        <p>{L("A smarter way to report village problems, track complaints and connect citizens with responsible authorities.", "గ్రామ సమస్యలను తెలియజేయడానికి, ఫిర్యాదుల స్థితిని తెలుసుకోవడానికి మరియు సంబంధిత అధికారులను సంప్రదించడానికి సులభమైన వేదిక.")}</p>
        <div className="hero-buttons">
          <a href="#complaint" className="primary-btn">
            <i className="fa-solid fa-plus"></i>
            <span>{L("Raise a Complaint", "ఫిర్యాదు నమోదు చేయండి")}</span>
          </a>
          <a href="#track" className="secondary-btn">
            <i className="fa-solid fa-magnifying-glass"></i>
            <span>{L("Track Complaint", "ఫిర్యాదు స్థితిని తెలుసుకోండి")}</span>
          </a>
        </div>
        <div className="hero-features">
          <span>
            <i className="fa-solid fa-shield-halved"></i>
            <span>{L("Transparent Process", "పారదర్శక ప్రక్రియ")}</span>
          </span>
          <span>
            <i className="fa-solid fa-clock"></i>
            <span>{L("Status Tracking", "స్థితి పరిశీలన")}</span>
          </span>
        </div>
      </div>
      <div className="hero-image">
        <div className="image-card">
          <div className="village-icon">
            <i className="fa-solid fa-house-flag"></i>
          </div>
          <h3>{L("Better Villages", "మెరుగైన గ్రామాలు")}</h3>
          <p>{L("Building a connected and responsible community.", "అందరినీ కలుపుతూ బాధ్యతాయుతమైన సమాజాన్ని నిర్మిద్దాం.")}</p>
          <div className="mini-status">
            <span className="status-dot"></span>
            <span>{L("Digital Complaint Portal", "డిజిటల్ ఫిర్యాదుల వేదిక")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesSection() {
  const { L } = useLang();
  return (
    <section className="section" id="services">
      <div className="section-heading">
        <span className="small-title">{L("OUR SERVICES", "మా సేవలు")}</span>
        <h2>{L("What Can We Help You With?", "మేము మీకు ఎలా సహాయపడగలం?")}</h2>
        <p>{L("Report common problems in your village through one platform.", "మీ గ్రామంలోని సాధారణ సమస్యలను ఒకే వేదిక ద్వారా తెలియజేయండి.")}</p>
      </div>
      <div className="services-grid">
        <div className="service-card">
          <div className="service-icon blue-bg">
            <i className="fa-solid fa-road"></i>
          </div>
          <h3>{L("Road Problems", "రోడ్ల సమస్యలు")}</h3>
          <p>{L("Report damaged roads, potholes and street issues.", "దెబ్బతిన్న రోడ్లు, గుంతలు మరియు వీధి సమస్యలను తెలియజేయండి.")}</p>
        </div>
        <div className="service-card">
          <div className="service-icon green-bg">
            <i className="fa-solid fa-droplet"></i>
          </div>
          <h3>{L("Water Supply", "నీటి సరఫరా")}</h3>
          <p>{L("Report drinking water and water supply problems.", "తాగునీరు మరియు నీటి సరఫరా సమస్యలను తెలియజేయండి.")}</p>
        </div>
        <div className="service-card">
          <div className="service-icon orange-bg">
            <i className="fa-solid fa-bolt"></i>
          </div>
          <h3>{L("Electricity", "విద్యుత్ సమస్యలు")}</h3>
          <p>{L("Report street light and electricity-related issues.", "వీధి దీపాలు మరియు విద్యుత్ సమస్యలను తెలియజేయండి.")}</p>
        </div>
        <div className="service-card">
          <div className="service-icon purple-bg">
            <i className="fa-solid fa-trash"></i>
          </div>
          <h3>{L("Sanitation", "పారిశుధ్యం")}</h3>
          <p>{L("Report garbage collection and drainage problems.", "చెత్త సేకరణ మరియు మురుగు కాలువల సమస్యలను తెలియజేయండి.")}</p>
        </div>
      </div>
    </section>
  );
}

export function ComplaintSection() {
  const { L } = useLang();
  return (
    <section className="complaint-section" id="complaint">
      <div className="complaint-info">
        <span className="small-title">{L("CITIZEN SUPPORT", "పౌరుల సహాయం")}</span>
        <h2>{L("Your Problem Deserves Attention.", "మీ సమస్యకు పరిష్కారం లభించాలి.")}</h2>
        <p>{L("Submit your village complaint with the required details. You can track its progress using your complaint ID.", "అవసరమైన వివరాలతో మీ గ్రామ సమస్యను నమోదు చేయండి. మీ ఫిర్యాదు ID ఉపయోగించి దాని పురోగతిని తెలుసుకోవచ్చు.")}</p>
        <div className="info-point">
          <i className="fa-solid fa-circle-check"></i>
          <span>{L("Simple complaint registration", "సులభమైన ఫిర్యాదు నమోదు")}</span>
        </div>
        <div className="info-point">
          <i className="fa-solid fa-circle-check"></i>
          <span>{L("Transparent complaint tracking", "పారదర్శక ఫిర్యాదు పరిశీలన")}</span>
        </div>
        <div className="info-point">
          <i className="fa-solid fa-circle-check"></i>
          <span>{L("Responsible authority routing", "సంబంధిత అధికారులకు ఫిర్యాదు పంపడం")}</span>
        </div>
      </div>
      <div className="complaint-card">
        <h3>{L("Raise a Complaint", "ఫిర్యాదు నమోదు చేయండి")}</h3>
        <p>{L("Enter your details below", "మీ వివరాలను క్రింద నమోదు చేయండి")}</p>
        <ComplaintForm />
      </div>
    </section>
  );
}

export function TrackSection() {
  const { L } = useLang();
  return (
    <section className="track-section" id="track">
      <div className="section-heading">
        <span className="small-title">{L("TRACK YOUR REQUEST", "మీ ఫిర్యాదును పరిశీలించండి")}</span>
        <h2>{L("Know Your Complaint Status", "మీ ఫిర్యాదు స్థితిని తెలుసుకోండి")}</h2>
        <p>{L("Enter your complaint ID to check its current status.", "మీ ఫిర్యాదు ప్రస్తుత స్థితిని తెలుసుకోవడానికి ID నమోదు చేయండి.")}</p>
      </div>
      <TrackBox />
    </section>
  );
}

export function HowSection() {
  const { L } = useLang();
  return (
    <section className="section" id="how">
      <div className="section-heading">
        <span className="small-title">{L("SIMPLE PROCESS", "సులభమైన విధానం")}</span>
        <h2>{L("How GramConnect Works", "GramConnect ఎలా పనిచేస్తుంది?")}</h2>
        <p>{L("Four simple steps to bring your village issue to attention.", "మీ గ్రామ సమస్యను సంబంధిత అధికారుల దృష్టికి తీసుకెళ్లే నాలుగు సులభమైన దశలు.")}</p>
      </div>
      <div className="steps-grid">
        <div className="step-card">
          <div className="step-number">
            {"01"}
          </div>
          <i className="fa-solid fa-file-circle-plus"></i>
          <h3>{L("Submit", "నమోదు")}</h3>
          <p>{L("Citizen submits a complaint with necessary details.", "పౌరుడు అవసరమైన వివరాలతో ఫిర్యాదు నమోదు చేస్తారు.")}</p>
        </div>
        <div className="step-card">
          <div className="step-number">
            {"02"}
          </div>
          <i className="fa-solid fa-clipboard-check"></i>
          <h3>{L("Review", "పరిశీలన")}</h3>
          <p>{L("Authorized staff reviews and routes the complaint.", "అధీకృత సిబ్బంది ఫిర్యాదును పరిశీలించి సంబంధిత అధికారులకు పంపిస్తారు.")}</p>
        </div>
        <div className="step-card">
          <div className="step-number">
            {"03"}
          </div>
          <i className="fa-solid fa-person-digging"></i>
          <h3>{L("Action", "చర్య")}</h3>
          <p>{L("Responsible department takes necessary action.", "బాధ్యత కలిగిన శాఖ అవసరమైన చర్యలు తీసుకుంటుంది.")}</p>
        </div>
        <div className="step-card">
          <div className="step-number">
            {"04"}
          </div>
          <i className="fa-solid fa-circle-check"></i>
          <h3>{L("Resolution", "పరిష్కారం")}</h3>
          <p>{L("Resolution is verified and status is updated.", "పరిష్కారాన్ని ధృవీకరించి ఫిర్యాదు స్థితిని నవీకరిస్తారు.")}</p>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  const { L } = useLang();
  return (
    <section className="about-section" id="about">
      <div>
        <span className="small-title">{L("ABOUT GRAMCONNECT", "గ్రామ్ కనెక్ట్ గురించి")}</span>
        <h2>{L("Connecting Citizens With Better Governance.", "మెరుగైన పాలన కోసం పౌరులను అనుసంధానించే వేదిక.")}</h2>
      </div>
      <p>{L("GramConnect is a smart village complaint management platform designed to improve communication between citizens and responsible local authorities through transparent tracking.", "గ్రామ్ కనెక్ట్ అనేది గ్రామ ప్రజలు మరియు సంబంధిత స్థానిక అధికారుల మధ్య సమాచారాన్ని మెరుగుపరచడానికి రూపొందించిన స్మార్ట్ గ్రామ ఫిర్యాదుల నిర్వహణ వేదిక.")}</p>
    </section>
  );
}
