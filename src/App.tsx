import { useState } from 'react';
import { Search, User, AlertCircle, Loader2, Globe } from 'lucide-react';
import RobloxAvatarViewer from './components/RobloxAvatarViewer';

const translations = {
  en: {
    title: "Roblox Avatar Viewer",
    description: "Enter a Roblox username to view their current 3D avatar.",
    placeholder: "Enter Roblox Username",
    showAvatar: "Show Avatar",
    loading: "Loading...",
    waiting: "Waiting for input...",
    loadingModel: "Loading 3D model...",
    transparencyFix: "Fix rendering issues (Transparency Fix)",
    userNotFound: "User not found.",
    avatarNotFound: "Avatar data could not be loaded.",
    genericError: "An error occurred.",
    selectLanguage: "Select Language",
    changeLanguage: "Change Language"
  },
  de: {
    title: "Roblox Avatar Viewer",
    description: "Gib einen Roblox-Benutzernamen ein, um den aktuellen 3D-Avatar anzuzeigen.",
    placeholder: "Roblox Username eingeben",
    showAvatar: "Avatar anzeigen",
    loading: "Lade...",
    waiting: "Warte auf Eingabe...",
    loadingModel: "Lade 3D-Modell...",
    transparencyFix: "Darstellungsfehler beheben (Transparenz-Fix)",
    userNotFound: "Benutzer nicht gefunden.",
    avatarNotFound: "Avatar-Daten konnten nicht geladen werden.",
    genericError: "Ein Fehler ist aufgetreten.",
    selectLanguage: "Sprache auswählen",
    changeLanguage: "Sprache ändern"
  },
  es: {
    title: "Visor de Avatar de Roblox",
    description: "Ingresa un nombre de usuario de Roblox para ver su avatar 3D actual.",
    placeholder: "Ingresar usuario de Roblox",
    showAvatar: "Mostrar Avatar",
    loading: "Cargando...",
    waiting: "Esperando entrada...",
    loadingModel: "Cargando modelo 3D...",
    transparencyFix: "Solucionar problemas de renderizado (Fijar transparencia)",
    userNotFound: "Usuario no encontrado.",
    avatarNotFound: "No se pudieron cargar los datos del avatar.",
    genericError: "Ocurrió un error.",
    selectLanguage: "Seleccionar Idioma",
    changeLanguage: "Cambiar Idioma"
  },
  fr: {
    title: "Visionneuse d'Avatar Roblox",
    description: "Entrez un nom d'utilisateur Roblox pour voir son avatar 3D actuel.",
    placeholder: "Entrer le nom d'utilisateur",
    showAvatar: "Afficher l'Avatar",
    loading: "Chargement...",
    waiting: "En attente de saisie...",
    loadingModel: "Chargement du modèle 3D...",
    transparencyFix: "Corriger les problèmes de rendu (Correction de transparence)",
    userNotFound: "Utilisateur introuvable.",
    avatarNotFound: "Les données de l'avatar n'ont pas pu être chargées.",
    genericError: "Une erreur s'est produite.",
    selectLanguage: "Choisir la langue",
    changeLanguage: "Changer de langue"
  }
};

type Language = keyof typeof translations;

export default function App() {
  const [language, setLanguage] = useState<Language | null>(null);
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disableTransparency, setDisableTransparency] = useState(true);

  const t = language ? translations[language] : translations.en;

  const fetchAvatar = async () => {
    if (!username.trim()) return;
    
    setLoading(true);
    setError(null);
    setAvatarUrl(null);

    try {
      // Step 1: Username -> UserID
      const userRes = await fetch(`/api/roblox/user/${encodeURIComponent(username)}`);
      if (!userRes.ok) {
        throw new Error(t.userNotFound);
      }
      const userData = await userRes.json();
      const userId = userData.id;

      // Step 2: UserID -> Avatar 3D Data
      const avatarRes = await fetch(`/api/roblox/avatar-3d/${userId}`);
      if (!avatarRes.ok) {
        throw new Error(t.avatarNotFound);
      }
      const avatarData = await avatarRes.json();
      
      setAvatarUrl(avatarData.avatar3DUrl);
    } catch (err: any) {
      setError(err.message || t.genericError);
    } finally {
      setLoading(false);
    }
  };

  if (!language) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col gap-8">
          <div className="text-center space-y-3">
            <Globe className="w-12 h-12 text-emerald-500 mx-auto" />
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Welcome
            </h1>
            <p className="text-zinc-400">
              Please select your language to continue.
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            <button onClick={() => setLanguage('en')} className="px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors flex items-center justify-between group">
              <span>English</span>
              <span className="text-2xl group-hover:scale-110 transition-transform">🇬🇧</span>
            </button>
            <button onClick={() => setLanguage('de')} className="px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors flex items-center justify-between group">
              <span>Deutsch</span>
              <span className="text-2xl group-hover:scale-110 transition-transform">🇩🇪</span>
            </button>
            <button onClick={() => setLanguage('es')} className="px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors flex items-center justify-between group">
              <span>Español</span>
              <span className="text-2xl group-hover:scale-110 transition-transform">🇪🇸</span>
            </button>
            <button onClick={() => setLanguage('fr')} className="px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors flex items-center justify-between group">
              <span>Français</span>
              <span className="text-2xl group-hover:scale-110 transition-transform">🇫🇷</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-6 flex flex-col items-center">
      <div className="w-full max-w-3xl flex flex-col gap-8 mt-12 relative">
        {/* Language Switcher */}
        <button 
          onClick={() => setLanguage(null)}
          className="absolute -top-12 right-0 flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <Globe className="w-4 h-4" />
          {t.changeLanguage}
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            <User className="w-10 h-10 text-emerald-500" />
            {t.title}
          </h1>
          <p className="text-zinc-400">
            {t.description}
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-zinc-500" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchAvatar()}
                placeholder={t.placeholder}
                className="block w-full pl-11 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
            <button
              onClick={fetchAvatar}
              disabled={loading || !username.trim()}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t.loading}
                </>
              ) : (
                t.showAvatar
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <input
              type="checkbox"
              id="transparency-toggle"
              checked={disableTransparency}
              onChange={(e) => setDisableTransparency(e.target.checked)}
              className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-900"
            />
            <label htmlFor="transparency-toggle" className="cursor-pointer select-none">
              {t.transparencyFix}
            </label>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 text-red-400">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* 3D Viewer Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative aspect-[4/3] sm:aspect-[16/9] flex items-center justify-center">
          {!avatarUrl && !loading && !error && (
            <div className="text-zinc-500 flex flex-col items-center gap-4">
              <User className="w-16 h-16 opacity-20" />
              <p>{t.waiting}</p>
            </div>
          )}
          
          {loading && (
            <div className="absolute inset-0 bg-zinc-900/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-10">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
              <p className="text-zinc-400 animate-pulse">{t.loadingModel}</p>
            </div>
          )}

          {avatarUrl && (
            <RobloxAvatarViewer avatarUrl={avatarUrl} disableTransparency={disableTransparency} />
          )}
        </div>
      </div>
    </div>
  );
}
