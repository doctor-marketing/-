/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { UserProfile, Mission, ProfileHeader } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import VentingCenter from './components/VentingCenter';
import AnalysisView from './components/AnalysisView';
import ProfilesPage from './components/ProfilesPage';
import EvolutionDashboard from './components/EvolutionDashboard';
import { Loader2, Users } from 'lucide-react';
import { requestNotificationPermission, checkFollowUp } from './services/notificationService';
import { db, UserProfileEntry } from './services/db';
import * as cryptoHelper from './lib/crypto';

type View = 'PROFILES' | 'DISCOVERY' | 'ANALYSIS' | 'DASHBOARD' | 'VENTING' | 'EVOLUTION';

export default function App() {
  const [profileHeaders, setProfileHeaders] = useState<ProfileHeader[]>([]);
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
  const [activeKey, setActiveKey] = useState<CryptoKey | null>(null);
  const [view, setView] = useState<View>('PROFILES');
  const [loading, setLoading] = useState(true);

  const loadProfiles = useCallback(async () => {
    const entries = await db.profiles.toArray();
    setProfileHeaders(entries.map(e => ({
      id: e.id,
      name: e.name,
      avatar: e.avatar,
      salt: e.salt,
      passwordHash: e.passwordHash
    })));
    setLoading(false);
  }, []);

  useEffect(() => {
    requestNotificationPermission();
    loadProfiles();

    const interval = setInterval(checkFollowUp, 60000);
    return () => clearInterval(interval);
  }, [loadProfiles]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const hasPendingTasks = activeProfile?.dailyTasks?.some(t => !t.completed);
      if (hasPendingTasks) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [activeProfile]);

  const saveToVault = async (profile: UserProfile, key: CryptoKey) => {
    const encrypted = await cryptoHelper.encryptData(JSON.stringify(profile), key);
    await db.profiles.update(profile.id, {
      encryptedVault: encrypted,
      lastActive: Date.now()
    });
  };

  const updateProfileData = async (updatedProfile: UserProfile) => {
    setActiveProfile(updatedProfile);
    if (activeKey) {
      await saveToVault(updatedProfile, activeKey);
    }
  };

  const selectProfile = async (id: string, password: string) => {
    const entry = await db.profiles.get(id);
    if (!entry) throw new Error('User not found');

    const salt = cryptoHelper.b64ToBuffer(entry.salt);
    const hash = await cryptoHelper.hashPassword(password, salt);

    if (hash !== entry.passwordHash) {
      throw new Error('Invalid password');
    }

    const key = await cryptoHelper.generateKey(password, salt);
    const decryptedJson = await cryptoHelper.decryptData(entry.encryptedVault, key);
    const profile = JSON.parse(decryptedJson) as UserProfile;

    setActiveProfile(profile);
    setActiveKey(key);
    
    if (profile.onboardingCompleted) {
      setView(profile.analysisReport ? 'DASHBOARD' : 'ANALYSIS');
    } else {
      setView('DISCOVERY');
    }
  };

  const createNewUser = async (name: string, password: string, avatar: string) => {
    const salt = cryptoHelper.generateSalt();
    const hash = await cryptoHelper.hashPassword(password, salt);
    const key = await cryptoHelper.generateKey(password, salt);
    
    const id = crypto.randomUUID();
    const newProfile: UserProfile = {
      id,
      name,
      avatar,
      onboardingCompleted: false,
      discoveryAnswers: [],
    };

    const encrypted = await cryptoHelper.encryptData(JSON.stringify(newProfile), key);

    const entry: UserProfileEntry = {
      id,
      name,
      avatar,
      salt: cryptoHelper.bufferToB64(salt),
      passwordHash: hash,
      encryptedVault: encrypted,
      lastActive: Date.now()
    };

    await db.profiles.add(entry);
    await loadProfiles();
    
    setActiveProfile(newProfile);
    setActiveKey(key);
    setView('DISCOVERY');
  };

  const handleDeleteProfile = async (id: string) => {
    await db.profiles.delete(id);
    await loadProfiles();
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const entry = JSON.parse(text) as UserProfileEntry;
      // Ensure it has basic structure
      if (!entry.passwordHash || !entry.encryptedVault) throw new Error();
      
      await db.profiles.add(entry);
      await loadProfiles();
      alert('تم استيراد الخزنة بنجاح');
    } catch (err) {
      alert('ملف غير صالح أو مستخدم موجود مسبقاً');
    }
  };

  const handleExport = async (id: string, password: string) => {
    const entry = await db.profiles.get(id);
    if (!entry) return;

    const salt = cryptoHelper.b64ToBuffer(entry.salt);
    const hash = await cryptoHelper.hashPassword(password, salt);

    if (hash !== entry.passwordHash) {
      throw new Error('Invalid password');
    }

    const blob = new Blob([JSON.stringify(entry)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mira_vault_${entry.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDiscoveryComplete = async (updatedProfile: UserProfile) => {
    setActiveProfile(updatedProfile);
    if (activeKey) {
      await saveToVault(updatedProfile, activeKey);
    }
    setView('ANALYSIS');
  };

  const handleAnalysisAccepted = () => {
    setView('DASHBOARD');
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center space-y-4 bg-[#0a0a0a]">
        <Loader2 className="w-12 h-12 text-[#d4a373] animate-spin" />
        <p className="text-lg font-serif italic text-[#f5f2ed]/60">نحن بصدد تأمين مسارك...</p>
      </div>
    );
  }

  if (view === 'PROFILES' || !activeProfile) {
    return (
      <ProfilesPage 
        profiles={profileHeaders}
        onSelect={selectProfile}
        onCreate={createNewUser}
        onDelete={handleDeleteProfile}
        onImport={handleImport}
        onExport={handleExport}
      />
    );
  }

  if (view === 'DISCOVERY' && activeProfile) {
    return <Onboarding profile={activeProfile} onComplete={handleDiscoveryComplete} />;
  }

  if (view === 'ANALYSIS' && activeProfile) {
    return <AnalysisView profile={activeProfile} onAccept={handleAnalysisAccepted} onUpdateProfile={updateProfileData} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f2ed]">
      <nav className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-[#d4a373]/10">
        <div className="font-serif text-xl text-[#d4a373]">مرايتي</div>
        <button 
          onClick={() => setView('PROFILES')}
          className="flex items-center gap-2 text-sm text-[#f5f2ed]/60 hover:text-[#d4a373] transition-colors"
        >
          <Users size={16} />
          تغيير المستخدم
        </button>
      </nav>

      <main className="pt-20">
        {view === 'DASHBOARD' && activeProfile ? (
          <Dashboard 
            profile={activeProfile}
            onUpdateProfile={updateProfileData}
            onNavigateToVenting={() => setView('VENTING')}
            onNavigateToEvolution={() => setView('EVOLUTION')}
          />
        ) : (
          view === 'VENTING' && activeProfile ? (
            <VentingCenter 
              profile={activeProfile}
              onBack={() => setView('DASHBOARD')}
              onUpdateProfile={updateProfileData}
            />
          ) : (
            view === 'EVOLUTION' && activeProfile && (
              <EvolutionDashboard 
                profile={activeProfile}
                onBack={() => setView('DASHBOARD')}
              />
            )
          )
        )}
      </main>
    </div>
  );
}
