/* Editable bulletin log. Add new entries at the top of this array.
   category must be one of: research, academic, life
   Optional photo fields, used only when a milestone image is available:
     image: relative path or URL, for example "assets/bulletin/asl-prize.jpg"
     imageAlt: short description of that photo
     imageFit: "cover" (default) or "contain" when text in the photo must stay fully visible
     imageAspect: "landscape", "portrait", or "wide"; photo cards render in a compact 16/10 frame
     imagePosition: CSS object-position, for example "center 28%" or "78% center"
   A photo renders in the card and opens in the lightbox when clicked.
   Omit both image and imageAlt for text-only cards. Do not add an empty placeholder image.
   Keep entries factual and public-safe. Do not add unpublished device numbers. */
window.BULLETIN_ENTRIES = [
  {
    id: "vcaa-mask-2026",
    dateLabel: "Dec 2026 – 2027",
    sortKey: "2026-12-20",
    category: "research",
    categoryLabel: "Research & Experiment Plans",
    title: "Monolithic Integration of Vertical In₂O₃ CAA Transistors",
    summary:
      "Currently focusing on the monolithic integration of vertical In₂O₃ channel-all-around (CAA) transistors, designing next-generation mask layouts in L-Edit and refining multi-layer lift-off and ALD spacer/gate-dielectric integration flows for scalable BEOL-compatible 3D integration.",
    highlight: true,
  },
  {
    id: "defense-target-2027",
    dateLabel: "Target Nov 2027",
    sortKey: "2027-11-01",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "Ph.D. thesis defense target",
    summary:
      "Targeting Ph.D. thesis defense ahead of the November 2027 KAUST convocation and planning post-Ph.D. semiconductor R&D and postdoctoral opportunities for Fall 2027.",
    highlight: true,
  },
  {
    id: "asl-prize-2026",
    dateLabel: "Dec 2026",
    sortKey: "2026-12-12",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "First Prize, ASL Annual Research Tournament 2026",
    summary:
      "Awarded First Prize at the ASL Annual Research Tournament 2026, KAUST, on 12 December 2026. The presentation covered vertical In₂O₃ channel-all-around transistors for high-density displays. The prize recognized that laboratory research talk at the annual ASL tournament.",
    highlight: true,
    image: "assets/milestones/asl_tournament_first_prize_2026.jpg",
    imageAlt:
      "Awarded First Prize at the ASL Annual Research Tournament 2026, KAUST, for presentation on Vertical In₂O₃ Channel-All-Around Transistors for high-density displays.",
    imageFit: "cover",
    imageAspect: "portrait",
    imagePosition: "center 32%",
  },
  {
    id: "nano-letters-2026",
    dateLabel: "Dec 2026",
    sortKey: "2026-12-01",
    category: "research",
    categoryLabel: "Research & Experiment Plans",
    title: "Nano Letters acceptance and ASL Research Reward 2026",
    summary:
      "The first-author manuscript “Vertical In₂O₃ Channel All Around Transistors” was accepted at Nano Letters (to appear 2027). Prof. Xiaohang Li presented the ASL Research Reward 2026 for publishing two first-author journal papers within 12 months. The award recognizes that publication record alongside the Nano Letters acceptance.",
    highlight: true,
    image: "assets/milestones/asl_research_reward_2026.jpg",
    imageAlt:
      "Leo Raj Solay receiving the ASL Research Reward 2026 from Prof. Xiaohang Li at KAUST for publishing two first-author journal papers within 12 months.",
    imageFit: "cover",
    imageAspect: "portrait",
    imagePosition: "center 28%",
  },
  {
    id: "spb-president-2026",
    dateLabel: "Sep 2026 – Present",
    sortKey: "2026-09-01",
    category: "life",
    categoryLabel: "Life & Leadership",
    title: "President, KAUST Student Programming Board",
    summary:
      "President of the KAUST Student Programming Board since September 2026, leading the SPB Executive Team. The role follows service as an Executive Board Member from September 2025 to September 2026, coordinating student programming and campus community activities at KAUST.",
    highlight: false,
    image: "assets/milestones/spb_executive_team_2026.jpg",
    imageAlt:
      "KAUST Student Programming Board Executive Board graphic listing Leo Raj Solay as SPB President.",
    imageFit: "contain",
    imageAspect: "wide",
    imagePosition: "center",
  },
  {
    id: "orientation-2026",
    dateLabel: "Aug 2026",
    sortKey: "2026-08-15",
    category: "life",
    categoryLabel: "Life & Leadership",
    title: "KAUST Orientation Leader, Fall 2026",
    summary:
      "Served as a KAUST Orientation Leader in Fall 2026, welcoming incoming graduate students to the university. The role supported their onboarding to campus life and academics at KAUST.",
    highlight: false,
    image: "assets/milestones/kaust_orientation_fall_2026.jpg",
    imageAlt: "KAUST Orientation 2026 group photograph of orientation leaders and staff on stage.",
    imageFit: "cover",
    imageAspect: "landscape",
    imagePosition: "center 42%",
  },
  {
    id: "deans-list-2026",
    dateLabel: "Sep 2026",
    sortKey: "2026-09-10",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "CEMSE 2025–2026 Dean’s List Honoree",
    summary:
      "Named to the KAUST CEMSE 2025–2026 Dean’s List in Electrical and Computer Engineering in recognition of doctoral academic and research standing in the CEMSE Division. Pictured with advisor Prof. Xiaohang Li.",
    highlight: false,
    image: "assets/img/milestones/deans_award_2026.jpg",
    imageAlt:
      "Prof. Xiaohang Li and Leo Raj Solay holding the CEMSE 2025–2026 Dean’s List Certificate of Recognition at KAUST.",
    imageFit: "cover",
    imageAspect: "wide",
    imagePosition: "center 18%",
  },
  {
    id: "apl-contacts-2026",
    dateLabel: "Dec 2025 – Feb 2026",
    sortKey: "2026-02-01",
    category: "research",
    categoryLabel: "Research & Experiment Plans",
    title: "ASL Tournament 2025 presenter and Ni/In₂O₃ contacts paper",
    summary:
      "Presented low-resistance Ni/In₂O₃ contact engineering at the ASL Annual Research Tournament 2025. The related first-author Applied Physics Letters study on Ni/In₂O₃ contacts for BEOL-compatible integration was published in February 2026. Collaborative 2026 papers in APL, on p-channel GaN MOSFETs, and in physica status solidi (a), on monolithic β-Ga₂O₃ inverters, appeared in the same period.",
    highlight: false,
    image: "assets/milestones/asl_tournament_2025.jpg",
    imageAlt:
      "Leo Raj Solay presenting “Engineering Low Resistance Ni/In₂O₃ for BEOL Compatible Integration” at the ASL Annual Research Tournament 2025, KAUST.",
    imageFit: "cover",
    imageAspect: "wide",
    imagePosition: "78% center",
  },
  {
    id: "proposal-2025",
    dateLabel: "Dec 2025",
    sortKey: "2025-12-01",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "Ph.D. Proposal Defense passed",
    summary:
      "Passed the Ph.D. Proposal Defense at KAUST (Vertical In₂O₃ Thin-Film Transistors for Scalable BEOL-Compatible 3D Integrated Electronics).",
    highlight: false,
  },
  {
    id: "nature-electronics-2025",
    dateLabel: "Oct 2025",
    sortKey: "2025-10-01",
    category: "research",
    categoryLabel: "Research & Experiment Plans",
    title: "Nature Electronics paper and Trusted Reviewer status",
    summary:
      "Co-authored Nature Electronics paper on three-dimensional integrated hybrid complementary circuits for large-area electronics; awarded IOP Publishing / ECS Trusted Reviewer Status (2025).",
    highlight: false,
  },
  {
    id: "orientation-spb-2025",
    dateLabel: "Aug – Sep 2025",
    sortKey: "2025-08-20",
    category: "life",
    categoryLabel: "Life & Leadership",
    title: "Orientation Leader and Student Programming Board appointment",
    summary:
      "KAUST Orientation Leader for Fall 2025, welcoming and onboarding incoming graduate students to campus life and academics at KAUST. Appointed to the KAUST Student Programming Board Executive Board in the same period, beginning subsequent service on the SPB executive team.",
    highlight: false,
    image: "assets/milestones/orientation_leaders_2025_group.jpg",
    imageAlt: "KAUST Fall 2025 orientation leaders and staff group photograph at the President’s Welcome Dinner.",
    imageFit: "cover",
    imageAspect: "landscape",
    imagePosition: "center 38%",
  },
  {
    id: "asl-tournament-2024",
    dateLabel: "Dec 2024",
    sortKey: "2024-12-15",
    category: "research",
    categoryLabel: "Research & Experiment Plans",
    title: "Research presenter, ASL Annual Research Tournament 2024",
    summary:
      "Research presenter at the ASL Annual Research Tournament 2024, KAUST, on 15 December 2024. The presentation covered oxide-semiconductor device research in the Advanced Semiconductor Laboratory.",
    highlight: false,
    image: "assets/milestones/asl_tournament_2024.jpg",
    imageAlt:
      "Leo Raj Solay presenting at the ASL Annual Research Tournament 2024, KAUST, beside the tournament title slide dated Sunday, December 15, 2024.",
    imageFit: "cover",
    imageAspect: "landscape",
    imagePosition: "center",
  },
  {
    id: "winter-camp-2024",
    dateLabel: "Jan – Feb 2024",
    sortKey: "2024-01-15",
    category: "life",
    categoryLabel: "Life & Leadership",
    title: "Winter Enrichment Program and Microelectronics Winter Camp",
    summary:
      "Completed the KAUST Winter Enrichment Program (WEP) in January–February 2024. Received a Certificate of Appreciation as Mentor for the KAUST Microelectronics Winter Camp 2024, supporting undergraduate, master’s, and junior Ph.D. participants during the camp.",
    highlight: false,
    image: "assets/milestones/mewc_2024_certificate.jpg",
    imageAlt:
      "Certificate of Appreciation presented to Leo Raj Solay as a mentor for the Microelectronics Winter Camp 2024, KAUST.",
    imageFit: "contain",
    imageAspect: "portrait",
    imagePosition: "center",
  },
  {
    id: "qualifiers-2023",
    dateLabel: "Dec 2023",
    sortKey: "2023-12-01",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "Ph.D. Qualifying Examinations passed",
    summary: "Passed the Ph.D. Qualifying Examinations in the CEMSE Division at KAUST.",
    highlight: false,
  },
  {
    id: "joined-asl-2023",
    dateLabel: "Aug 2023",
    sortKey: "2023-08-01",
    category: "academic",
    categoryLabel: "Academic Milestones",
    title: "Joined the Advanced Semiconductor Laboratory at KAUST",
    summary:
      "Joined the Advanced Semiconductor Laboratory (ASL) at KAUST under Prof. Xiaohang Li as a Ph.D. researcher, transitioning from nanowire and tunnel-FET device modeling (NIT Jalandhar) into experimental cleanroom fabrication of vertical In₂O₃ oxide-semiconductor transistors.",
    highlight: false,
  },
];
