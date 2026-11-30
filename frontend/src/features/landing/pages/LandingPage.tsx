import React, { useState, useEffect, lazy, Suspense } from 'react';
import ProfilePanel from '../components/ProfilePanel';
import AboutSection from '../components/AboutSection';
import SkillsMarquee from '../components/SkillsMarquee';
import ProjectsCarousel from '../components/ProjectsCarousel';
import StarField from '../../../components/StarField';
import { getProfile, getSkills, getProjects, type ProfileData } from '../../admin/api/admin.api';
import type { Project } from '../../projects/data/projects';
const SmoothCursor = lazy(() =>
  import('@/components/ui/smooth-cursor').then((module) => ({
    default: module.SmoothCursor,
  }))
);
const ContactModal = lazy(
  () => import('../components/ContactModal')
);
const EchoChatPanel = lazy(
  () => import('../components/EchoChatPanel')
)

const THEME_STORAGE_KEY = 'ace_theme';

const LandingPage: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark';
  });

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    let isMounted = true;

    const fetchLandingData = async () => {
      try {
        const [profileRes, skillsRes, projectsRes] = await Promise.allSettled([
          getProfile(),
          getSkills(),
          getProjects(),
        ]);

        if (!isMounted) return;

        if (profileRes.status === 'fulfilled' && profileRes.value?.user) {
          setProfile(profileRes.value.user);
        }

        if (skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value?.skills)) {
          const names = skillsRes.value.skills.map((s: any) => s.name);
          if (names.length > 0) setSkills(names);
        }

        if (projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value?.projects)) {
          const formatted: Project[] = projectsRes.value.projects.map((p: any) => ({
            id: p._id,
            title: p.title,
            category: 'Project',
            description: p.description,
            technologies: Array.isArray(p.skills) ? p.skills.map((s: any) => s.name) : [],
            imageUrl: p.thumbnail,
            liveUrl: p.liveUrl,
            githubUrl: p.githubUrl,
          }));
          if (formatted.length > 0) setProjects(formatted);
        }
      } catch (err) {
        console.error('Failed to fetch landing data:', err);
      }
    };

    fetchLandingData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    const root = document.documentElement;

    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const isDark = theme === 'dark';
  const pageBg = isDark ? 'bg-black text-white' : 'bg-white text-black';

  return (
    <main
      className={`relative min-h-screen w-full ${pageBg} flex flex-col lg:flex-row antialiased selection:bg-white selection:text-black transition-colors duration-300 overflow-x-hidden select-none`}
    >
      <Suspense fallback={null}>
        <SmoothCursor />
      </Suspense>

      {/* Star field — only on dark theme */}
      <StarField theme={theme} />

      {/* Page content */}
      <div className="relative z-10 w-full max-w-[1800px] mx-auto flex flex-col lg:flex-row flex-1">

        {/* Left Section – Profile Panel */}
        <div className="w-full lg:w-[320px] xl:w-[380px] 2xl:w-[420px] shrink-0 p-6 sm:p-8 lg:min-h-screen flex flex-col justify-center items-center">
          <ProfilePanel
            theme={theme}
            name={profile?.name}
            avatarUrl={profile?.profileImage}
            resumeUrl={profile?.resume}
            githubUrl={profile?.socialLinks?.github}
            linkedinUrl={profile?.socialLinks?.linkedin}
            onToggleTheme={toggleTheme}
            onAskAi={() => setIsChatOpen(true)}
            onGetInTouch={() => setIsContactOpen(true)}
            className="w-full max-w-sm sm:max-w-md lg:max-w-none"
          />
        </div>

        {/* Right Section – Main Content Panel */}
        <div className="flex-1 w-full min-w-0 px-4 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-10 lg:p-5 xl:p-8 2xl:p-10 flex flex-col justify-start lg:justify-center space-y-4 sm:space-y-6">
          <AboutSection theme={theme} aboutText={profile?.about} />
          <SkillsMarquee theme={theme} skills={skills} />
          <ProjectsCarousel theme={theme} projects={projects} />
        </div>

      </div>

      {/* Echo AI Chat Panel */}
      <Suspense fallback={null}>
        {isChatOpen && (
          <EchoChatPanel
            theme={theme}
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
          />
        )}
      </Suspense>

      {/* Contact Modal */}
      <Suspense fallback={null}>
        {isContactOpen && (
          <ContactModal
            theme={theme}
            isOpen={isContactOpen}
            onClose={() => setIsContactOpen(false)}
            linkedinUrl={profile?.socialLinks?.linkedin}
            xUrl={profile?.socialLinks?.twitter}
            instagramUrl={profile?.socialLinks?.instagram}
          />
        )}
      </Suspense>
    </main>
  );
};

export default LandingPage;
