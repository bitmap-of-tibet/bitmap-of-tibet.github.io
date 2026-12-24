window.TIBET_DATA = {
  TIBETAN_ALPHABET: [
    "ཀ", "ཁ", "ག", "ང", "ཅ", "ཆ", "ཇ", "ཉ",
    "ཏ", "ཐ", "ད", "ན", "པ", "ཕ", "བ", "མ",
    "ཙ", "ཚ", "ཛ", "ཝ", "ཞ", "ཟ", "འ", "ཡ",
    "ར", "ལ", "ཤ", "ས", "ཧ", "ཨ"
  ],

  VESSELS: [
    { id: "open_space",     label: "Open-Air Lotus Projection" },
    { id: "crystal_prism",  label: "Beveled Laser-Etched Prism" },
    { id: "crystal_sphere", label: "Temple Crystal Sphere" },
    { id: "thangka_scroll", label: "3D Silk Brocade Thangka Scroll" },
    { id: "kumbum_stupa",   label: "Gyangtse Octagonal Stupa" }
  ],

  RENDER_STYLES: [
    { id: "sand_to_3d",     label: "3D Rising Sand Mandala" },
    { id: "solid_thangka",  label: "Solid Mineral Thangka" },
    { id: "gilded_statue",  label: "3D Gilded Statue" },
    { id: "all_blue_holo",  label: "All-Blue Lapis Hologram" },
    { id: "prismatic_holo", label: "Bioluminescent Hologram" }
  ],

  ICONOMETRY: {
    buddha10: {
      label: "10-Face Buddha Thig-Tse",
      yRatios: [-0.42, -0.35, -0.28, -0.20, -0.13, -0.02, 0.11, 0.24, 0.36],
      xRatios: [-0.28, -0.16, -0.08, 0, 0.08, 0.16, 0.28],
      axisTilt: 0.0
    },
    bodhisattva9: {
      label: "9-Face Tribhanga Grid",
      yRatios: [-0.41, -0.33, -0.25, -0.17, -0.04, 0.10, 0.24, 0.36],
      xRatios: [-0.26, -0.14, -0.05, 0.02, 0.08, 0.16, 0.26],
      axisTilt: 0.036
    },
    wrathful8: {
      label: "8-Face Pratyalidha Grid",
      yRatios: [-0.40, -0.28, -0.16, 0.0, 0.16, 0.34],
      xRatios: [-0.32, -0.20, -0.10, 0, 0.10, 0.20, 0.32],
      axisTilt: -0.026
    },
    vajravali4: {
      label: "Vajravali 4-Mandala Matrix",
      yRatios: [-0.38, -0.20, 0, 0.20, 0.38],
      xRatios: [-0.32, -0.16, 0, 0.16, 0.32],
      axisTilt: 0.0
    }
  },

  PANTHEON: [
    { name: "Green Tara Sand Mandala",      hue: 158, accent: 45,  ico: "bodhisattva9", posture: "seated" },
    { name: "Medicine Buddha (Lapis)",      hue: 212, accent: 46,  ico: "buddha10",     posture: "seated" },
    { name: "Buddha Amitabha (Coral)",      hue: 346, accent: 44,  ico: "buddha10",     posture: "seated" },
    { name: "Buddha Shakyamuni (Gold)",     hue: 40,  accent: 204, ico: "buddha10",     posture: "seated" },
    { name: "Kalachakra & Vishvamata",      hue: 218, accent: 12,  ico: "wrathful8",    posture: "yabyum" },
    { name: "Vajrabhairava Protector",      hue: 235, accent: 8,   ico: "wrathful8",    posture: "yabyum" },
    { name: "Chaturmukha Mahakala",         hue: 248, accent: 42,  ico: "wrathful8",    posture: "wrathful" },
    { name: "White Tara (Healing)",         hue: 186, accent: 48,  ico: "bodhisattva9", posture: "seated" },
    { name: "Avalokiteshvara (Chenrezig)",  hue: 196, accent: 338, ico: "bodhisattva9", posture: "multiarm" },
    { name: "Manjushri (Wisdom Sword)",     hue: 34,  accent: 190, ico: "bodhisattva9", posture: "seated" },
    { name: "Padmasambhava (Lotus-Born)",   hue: 18,  accent: 202, ico: "buddha10",     posture: "seated" },
    { name: "Vajrasattva (Diamond)",        hue: 192, accent: 50,  ico: "bodhisattva9", posture: "yabyum" },
    { name: "Vajravali Four Mandalas",      hue: 176, accent: 44,  ico: "vajravali4",   posture: "quad" },
    { name: "Dharmachakra (Wheel of Life)", hue: 30,  accent: 168, ico: "buddha10",     posture: "wheel" },
    { name: "Vajrakilaya (Phurba)",         hue: 198, accent: 14,  ico: "wrathful8",    posture: "wrathful" },
    { name: "Ushnishavijaya (Longevity)",   hue: 48,  accent: 194, ico: "bodhisattva9", posture: "multiarm" }
  ],

  SUN_RA_DEITY: {
    name: "Le Sony'r Ra (Saturn Arkestra)",
    hue: 44,
    accent: 282,
    ico: "buddha10",
    posture: "sunra"
  },

  MANTRAS: [
    "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ",
    "ཨོཾ་ཨཱཿ་ཧཱུྃ་བཛྲ་གུ་རུ་པདྨ་སིདྡྷི་ཧཱུྃ",
    "ཨོཾ་ཏཱ་རེ་ཏུཏྟཱ་རེ་ཏུ་རེ་སྭཱ་ཧཱ",
    "ཨོཾ་མུ་ནི་མུ་ནི་མ་ཧཱ་མུ་ནི་ཡེ་སྭཱ་ཧཱ",
    "ཨོཾ་བཛྲ་སཏྭ་ཧཱུྃ"
  ],

  SEED_SYLLABLES: ["ཨོཾ", "ཨཱཿ", "ཧཱུྃ", "ཏཱཾ", "ཧྲཱིཿ", "དྷཱིཿ", "ཕཊ", "སྭཱ"]
};

