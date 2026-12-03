// Contenu du questionnaire (copié du doc "Questionnaire Personal Branding v1")
const PARTS = { A: "Cadrage", B: "Personnalité", C: "Compétences et valeurs", D: "Goûts visuels" };

const AXES = {
  P1: ["Posé", "Dynamique"],
  P2: ["Analytique", "Intuitif"],
  P3: ["Discret", "Affirmé"],
  P4: ["Structuré", "Spontané"],
  P5: ["Formel", "Décontracté"],
  P6: ["Classique", "Audacieux"]
};

// [axe, question, A(-2), B(-1), C(+1), D(+2)]
const PERSO = [
  ["P1","Ton week-end idéal ?","Un livre et du calme chez moi","Une balade tranquille avec un ou deux proches","Une sortie ou un événement, sans trop de planning","Un programme chargé du matin au soir"],
  ["P1","Lors d'une longue journée de travail ?","J'avance lentement et sûrement","Je garde un rythme régulier avec des pauses","Je m'active vite puis je souffle","Plus j'avance, plus j'ai d'énergie"],
  ["P1","Quand un projet démarre ?","J'attends d'avoir tout compris avant de bouger","Je prends le temps de bien démarrer","Je me lance vite et j'ajuste en route","Je démarre tout de suite, l'action d'abord"],
  ["P1","Tes amis te décrivent comme quelqu'un de ?","Calme et apaisant","Tranquille mais présent","Enthousiaste","Plein d'énergie, un moteur"],
  ["P2","Pour une décision importante ?","Je compare des chiffres et des faits","Je liste avantages et inconvénients, puis je tranche","J'écoute mon ressenti après avoir réfléchi","Je suis mon instinct, je sais tout de suite"],
  ["P2","Dans un exposé, tu retiens ce qui est ?","Précis et sourcé","Clair et bien démontré","Illustré par une histoire","Ce qui m'a ému ou donné envie"],
  ["P2","Un collègue est en difficulté ?","Je cherche la cause du problème","Je propose une méthode pour le résoudre","Je commence par l'écouter","Je sens ce dont il a besoin et je l'encourage"],
  ["P2","Quand on te propose un service ou un produit, qu'est-ce qui te convainc le plus ?","Les résultats mesurés","Une méthode claire et expliquée","La personne et sa vision","L'enthousiasme qui s'en dégage"],
  ["P3","En réunion ?","J'écoute et je parle si on me le demande","Je parle quand j'ai un point précis","Je donne mon avis assez facilement","Je prends souvent la parole en premier"],
  ["P3","Quand tu réussis quelque chose ?","Je le garde pour moi","J'en parle à mes proches","Je le partage volontiers","Je le fais savoir largement"],
  ["P3","Publier en ligne, ça te fait ?","Très mal à l'aise","Hésiter longtemps avant de publier","Un peu de stress, mais je le fais","Plaisir, j'aime être vu"],
  ["P3","On retient de toi ?","Un travail de qualité, sans bruit","Quelqu'un de fiable","Quelqu'un aux idées marquées","Quelqu'un dont on se souvient tout de suite"],
  ["P4","Ton espace de travail ?","Tout est rangé, chaque chose à sa place","Plutôt ordonné","Un peu en désordre, mais je m'y retrouve","Chaotique, c'est mon mode créatif"],
  ["P4","Pour un projet ?","Planning détaillé dès le départ","Grandes étapes, puis je suis le plan","Quelques repères, je m'adapte","Aucun plan, j'improvise"],
  ["P4","Un imprévu arrive ?","Ça me dérange, je réorganise tout","Je recadre vite","Je m'adapte sans trop de mal","J'adore, c'est plus intéressant"],
  ["P4","Pour publier régulièrement ?","Calendrier éditorial fixe","Rythme régulier, idées notées à l'avance","Je publie quand j'ai une idée","Je poste sur le moment, selon l'inspiration"],
  ["P5","Un message à un recruteur ?","Vouvoiement, formules classiques","Poli et sobre, avec un peu de chaleur","Naturel et direct","Ton léger, avec une touche d'humour"],
  ["P5","L'humour dans une communication pro ?","Je l'évite","Une pointe, rarement","Souvent, ça détend","Partout, c'est ma signature"],
  ["P5","Ta tenue pour un premier rendez-vous pro ?","Formelle","Soignée et classique","Décontractée mais propre","Mon style perso, sans me forcer"],
  ["P5","Ton post idéal ?","Sérieux et structuré","Professionnel mais accessible","Conversationnel","Léger, avec second degré"],
  ["P6","Pour choisir un logo ?","Sobre et intemporel","Élégant et reconnaissable","Original, un peu surprenant","Qui ne ressemble à rien d'autre"],
  ["P6","Face à une méthode éprouvée ?","Je la suis telle quelle","Je l'adapte légèrement","Je cherche une variante","J'invente la mienne"],
  ["P6","Tu veux être perçu comme ?","Rassurant","Compétent","Singulier","Surprenant, avant-gardiste"],
  ["P6","Ton rapport aux tendances ?","Je les ignore","Je les observe de loin","J'en adopte certaines","J'essaie de les devancer"]
];

const DOMAINES = ["Création et design","Communication et marketing","Tech et numérique","Commerce et vente","Gestion, finance et droit","Santé et social","Éducation et formation","Industrie et ingénierie","Culture et médias","Autre"];

const SKILLS = {
  "Création et design": ["Identité visuelle","Illustration","Motion design","UI/UX","Direction artistique","Photo","Vidéo","Mise en page"],
  "Communication et marketing": ["Réseaux sociaux","Rédaction","SEO","E-mailing","Stratégie de contenu","Relations presse","Analyse de données","Événementiel"],
  "Tech et numérique": ["Développement web","Mobile","Data","Cybersécurité","Cloud","IA","Gestion de projet","Support technique"],
  "Commerce et vente": ["Prospection","Négociation","Relation client","Gestion de comptes","E-commerce","Merchandising","Veille marché","Closing"],
  "Gestion, finance et droit": ["Comptabilité","Contrôle de gestion","Audit","Analyse financière","Droit des contrats","Conformité","Fiscalité","Paie"],
  "Santé et social": ["Accompagnement","Écoute active","Soins","Prévention","Médiation","Animation","Suivi de dossiers","Pédagogie"],
  "Éducation et formation": ["Conception de cours","Animation","Pédagogie","E-learning","Évaluation","Coaching","Tutorat","Ingénierie de formation"],
  "Industrie et ingénierie": ["Conception","Gestion de production","Qualité","Maintenance","CAO","Logistique","Sécurité","Amélioration continue"],
  "Culture et médias": ["Rédaction","Journalisme","Montage","Production","Médiation culturelle","Podcast","Photographie","Édition"],
  "Autre": ["Gestion de projet","Communication","Organisation","Analyse","Relation client","Travail en équipe","Rédaction","Esprit de synthèse"]
};

const QUALITES = ["Rigueur","Créativité","Écoute","Curiosité","Autonomie","Sens du collectif","Adaptabilité","Persévérance","Leadership","Organisation"];
const VALEURS = ["Excellence","Liberté","Entraide","Impact","Transparence","Innovation","Fiabilité","Plaisir","Apprentissage","Simplicité","Engagement","Authenticité"];

const FONT_OPTS = [
  { t: "Serif classique", css: "Georgia, serif", names: "Playfair Display / Libre Baskerville" },
  { t: "Sans neutre", css: "Arial, sans-serif", names: "Lato / Source Sans" },
  { t: "Géométrique", css: "Verdana, sans-serif", names: "Space Grotesk" },
  { t: "Expressive", css: "'Trebuchet MS', sans-serif; font-weight:800", names: "Syne / Fredoka" }
];

const TONES = {
  "Expert": "Précis, factuel, chiffres et preuves à l'appui. Exemple : « Trois indicateurs suffisent pour piloter une campagne. »",
  "Pédagogue": "Clair, accessible, tu expliques étape par étape. Exemple : « Voici comment j'ai appris à lire un tableau de bord. »",
  "Inspirant": "Chaleureux, tu partages envies et vision. Exemple : « Chaque projet commence par une envie : voici la mienne. »",
  "Direct": "Court, franc, orienté action. Exemple : « Mon offre : des visuels clairs en 5 jours. Contactez-moi. »"
};
