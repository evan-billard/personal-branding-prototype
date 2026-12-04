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
  ["P1", "Comment imagines-tu ton week-end idéal ?", "Tranquille, avec un livre chez moi", "Une balade calme avec un ou deux proches", "Une sortie ou un événement, sans trop de planning", "Un programme chargé du matin au soir"],
  ["P1", "Comment vis-tu une longue journée de travail ?", "J'avance lentement mais sûrement", "Je garde un rythme régulier, avec des pauses", "Je m'active vite, puis je souffle", "Plus j'avance, plus j'ai d'énergie"],
  ["P1", "Comment démarres-tu un nouveau projet ?", "J'attends d'avoir tout compris avant de bouger", "Je prends le temps de bien démarrer", "Je me lance vite et j'ajuste en route", "Je démarre tout de suite, l'action d'abord"],
  ["P1", "Comment tes amis te décriraient-ils ?", "Calme et apaisant", "Tranquille, mais bien présent", "Enthousiaste", "Plein d'énergie, un vrai moteur"],
  ["P2", "Comment prends-tu une décision importante ?", "Je compare des chiffres et des faits", "Je liste les avantages et inconvénients, puis je tranche", "J'écoute mon ressenti après avoir réfléchi", "Je suis mon instinct, je sais tout de suite"],
  ["P2", "Qu'est-ce qui te marque le plus dans un exposé ?", "Un contenu précis et sourcé", "Une démonstration claire", "Une histoire qui illustre le propos", "Ce qui m'émeut ou me donne envie"],
  ["P2", "Comment réagis-tu quand un collègue est en difficulté ?", "Je cherche la cause du problème", "Je lui propose une méthode pour s'en sortir", "Je commence par l'écouter", "Je sens ce dont il a besoin et je l'encourage"],
  ["P2", "Quand on te propose un service ou un produit, qu'est-ce qui te convainc le plus ?", "Des résultats mesurés", "Une méthode claire et expliquée", "La personne qui le porte et sa vision", "L'enthousiasme qu'elle dégage"],
  ["P3", "Comment te comportes-tu en réunion ?", "J'écoute et je ne parle que si on me le demande", "Je prends la parole quand j'ai un point précis", "Je donne mon avis assez facilement", "Je prends souvent la parole en premier"],
  ["P3", "Que fais-tu quand tu réussis quelque chose ?", "Je le garde pour moi", "J'en parle à mes proches", "Je le partage volontiers", "Je le fais savoir largement"],
  ["P3", "Quand tu dois publier un contenu en ligne, qu'est-ce que tu ressens ?", "Un vrai malaise, je préfère éviter", "J'hésite longtemps avant de publier", "Un peu de stress, mais je le fais", "Du plaisir, j'aime être vu"],
  ["P3", "Qu'aimerais-tu que les gens retiennent de toi ?", "La qualité de mon travail, fait sans bruit", "Ma fiabilité", "Mes idées bien affirmées", "Une personnalité qu'on n'oublie pas"],
  ["P4", "Comment est ton espace de travail ?", "Tout est rangé, chaque chose à sa place", "Plutôt ordonné", "Un peu en désordre, mais je m'y retrouve", "Chaotique, c'est mon mode créatif"],
  ["P4", "Comment organises-tu un projet ?", "Avec un planning détaillé dès le départ", "Avec de grandes étapes que je suis ensuite", "Avec quelques repères, et je m'adapte", "Sans plan, j'improvise"],
  ["P4", "Comment réagis-tu face à un imprévu ?", "Ça me dérange, je réorganise tout", "Je recadre vite", "Je m'adapte sans trop de mal", "J'adore, ça rend les choses plus intéressantes"],
  ["P4", "Comment publierais-tu régulièrement ?", "Avec un calendrier éditorial fixe", "À un rythme régulier, avec des idées notées à l'avance", "Quand j'ai une idée", "Sur le moment, selon l'inspiration"],
  ["P5", "Quel ton adoptes-tu pour écrire à un recruteur ?", "Très formel : vouvoiement et formules classiques", "Poli et sobre, avec un peu de chaleur", "Naturel et direct", "Léger, avec une touche d'humour"],
  ["P5", "Quelle place donnes-tu à l'humour dans ta communication pro ?", "Aucune, je l'évite", "Une pointe, rarement", "Souvent, ça détend", "Partout, c'est ma signature"],
  ["P5", "Comment t'habilles-tu pour un premier rendez-vous pro ?", "Tenue formelle", "Soignée et classique", "Décontractée, mais propre", "Avec mon style perso, sans me forcer"],
  ["P5", "Quel type de post publierais-tu ?", "Sérieux et structuré", "Professionnel, mais accessible", "Conversationnel", "Léger, avec du second degré"],
  ["P6", "Quel logo choisirais-tu pour toi ?", "Sobre et intemporel", "Élégant et reconnaissable", "Original, un peu surprenant", "Qui ne ressemble à rien d'autre"],
  ["P6", "Quand on te donne une méthode qui a déjà fait ses preuves, comment réagis-tu ?", "Je la suis telle quelle", "Je l'adapte légèrement", "Je cherche une variante", "J'invente la mienne"],
  ["P6", "Comment aimerais-tu qu'on te perçoive ?", "Comme quelqu'un de rassurant", "Comme quelqu'un de compétent", "Comme quelqu'un de singulier", "Comme quelqu'un de surprenant, d'avant-garde"],
  ["P6", "Quel est ton rapport aux tendances ?", "Je les ignore", "Je les observe de loin", "J'en adopte certaines", "J'essaie de les devancer"]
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
  { t: "Expressive", css: "'Bricolage Grotesque', sans-serif; font-weight:700", names: "Bricolage Grotesque" }
];

const TONES = {
  "Expert": "Précis, factuel, chiffres et preuves à l'appui. Exemple : « Trois indicateurs suffisent pour piloter une campagne. »",
  "Pédagogue": "Clair, accessible, tu expliques étape par étape. Exemple : « Voici comment j'ai appris à lire un tableau de bord. »",
  "Inspirant": "Chaleureux, tu partages envies et vision. Exemple : « Chaque projet commence par une envie : voici la mienne. »",
  "Direct": "Court, franc, orienté action. Exemple : « Mon offre : des visuels clairs en 5 jours. Contactez-moi. »"
};
