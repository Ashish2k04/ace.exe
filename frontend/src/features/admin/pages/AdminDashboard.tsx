
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { LogOut, ArrowLeft, Shield } from 'lucide-react';
import StarField from '../../../components/StarField';
import { SmoothCursor } from '@/components/ui/smooth-cursor';
import { useAuth } from '../../auth/hooks/useAuth.hook';
import { useAdmin } from '../hooks/useAdmin.hook';
import type { AdminProject } from '../hooks/useAdmin.hook';

// Admin Components
import ProfileNameSection from '../components/ProfileNameSection';
import ProfileImageSection from '../components/ProfileImageSection';
import AboutEditor from '../components/AboutEditor';
import SkillsManager from '../components/SkillsManager';
import ResumeManager from '../components/ResumeManager';
import AccountSecuritySection from '../components/AccountSecuritySection';
import SocialLinksManager, {
  type SocialLinks,
} from '../components/SocialLinksManager';
import ProjectForm, {
  type AddProjectPayload,
} from '../components/ProjectForm';
import ProjectList from '../components/ProjectList';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast, { type ToastMessage } from '../components/Toast';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, handleLogout } = useAuth();

  const {
    profile,
    skills,
    projects,
    handleUpdateName,
    handleUpdateAbout,
    handleUpdateProfileImage,
    handleUpdateResume,
    handleCreateSkill,
    handleDeleteSkill,
    handleCreateProject,
    handleDeleteProject,
    handleUpdateEmail,
    handleResetPassword,
    handleUpdateSocialLinks,
    handleLogout: adminLogout,
  } = useAdmin();

  // Protect route if user becomes null
  React.useEffect(() => {
    if (!user) {
      navigate('/admin/login', { replace: true });
    }
  }, [user, navigate]);

  // Toast notification management
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (
    message: string,
    type: 'success' | 'error' | 'info' = 'success'
  ) => {
    const id = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 9)}`;

    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-dismiss after 3.5s
    setTimeout(() => {
      removeToast(id);
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Confirm delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'skill'; name: string }
    | { type: 'project'; project: AdminProject }
    | null
  >(null);

  // Handlers integrated with useAdmin API hook
  const handleUpdateNameSubmit = async (newName: string) => {
    try {
      await handleUpdateName(newName);
      addToast(`Profile name updated to "${newName}".`, 'success');
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to update profile name.',
        'error'
      );
      throw err;
    }
  };

  const handleUpdatePfpSubmit = async (file: File) => {
    try {
      await handleUpdateProfileImage(file);
      addToast('Profile picture updated successfully.', 'success');
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to update profile picture.',
        'error'
      );
      throw err;
    }
  };

  const handleSaveAboutSubmit = async (newAbout: string) => {
    try {
      await handleUpdateAbout(newAbout);
      addToast('About description saved successfully.', 'success');
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to save about description.',
        'error'
      );
      throw err;
    }
  };

  const handleAddSkillSubmit = async (newSkill: string) => {
    try {
      await handleCreateSkill(newSkill);
      addToast(`Skill "${newSkill}" added successfully.`, 'success');
    } catch (err: any) {
      addToast(
        err?.response?.data?.message || 'Failed to add skill.',
        'error'
      );
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === 'skill') {
        const targetSkill = skills.find(
          (s) =>
            s.name.toUpperCase() ===
            deleteTarget.name.toUpperCase()
        );

        if (targetSkill) {
          await handleDeleteSkill(targetSkill._id);
          addToast(
            `Skill "${deleteTarget.name}" deleted.`,
            'info'
          );
        } else {
          addToast('Skill not found.', 'error');
        }
      } else if (deleteTarget.type === 'project') {
        await handleDeleteProject(deleteTarget.project.id);
        addToast(
          `Project "${deleteTarget.project.title}" deleted.`,
          'info'
        );
      }
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to delete item.',
        'error'
      );
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleUpdateResumeSubmit = async (file: File) => {
    try {
      await handleUpdateResume(file);
      addToast(
        `Resume "${file.name}" uploaded successfully.`,
        'success'
      );
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to upload resume.',
        'error'
      );
      throw err;
    }
  };

  const handleUpdatePasswordSubmit = async ({
    oldPassword,
    newPassword,
  }: {
    oldPassword: string;
    newPassword: string;
  }) => {
    try {
      await handleResetPassword(oldPassword, newPassword);
      addToast('Password updated successfully.', 'success');
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to update password.',
        'error'
      );
      throw err;
    }
  };

  const handleUpdateEmailSubmit = async (newEmail: string) => {
    try {
      await handleUpdateEmail(newEmail);
      addToast(
        `Email updated to "${newEmail}" successfully.`,
        'success'
      );
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to update email.',
        'error'
      );
      throw err;
    }
  };

  // Update social links through backend API
  const handleUpdateSocialLinksSubmit = async (
    updatedLinks: SocialLinks
  ) => {
    try {
      await handleUpdateSocialLinks(updatedLinks);

      addToast(
        'Social media links updated successfully.',
        'success'
      );
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to update social links.',
        'error'
      );
      throw err;
    }
  };

  const handleAddProjectSubmit = async (
    newProjData: AddProjectPayload
  ) => {
    try {
      if (!newProjData.screenshotFile) {
        addToast(
          'Project thumbnail image is required.',
          'error'
        );
        return;
      }

      // Collect skill IDs from backend skills,
      // auto-creating missing ones if needed
      const skillIds: string[] = [];

      for (const tech of newProjData.technologies) {
        let matched = skills.find(
          (s) =>
            s.name.toUpperCase() ===
            tech.trim().toUpperCase()
        );

        if (!matched) {
          try {
            const res = await handleCreateSkill(
              tech.trim()
            );

            if (res?.skill?._id) {
              matched = res.skill;
            }
          } catch {
            // Skill might already exist or validation error
          }
        }

        if (matched?._id) {
          skillIds.push(matched._id);
        }
      }

      await handleCreateProject({
        title: newProjData.title,
        description: newProjData.description,
        liveUrl: newProjData.liveUrl,
        githubUrl: newProjData.githubUrl,
        thumbnail: newProjData.screenshotFile,
        skillIds,
      });

      addToast(
        `Project "${newProjData.title}" created successfully.`,
        'success'
      );
    } catch (err: any) {
      addToast(
        err?.response?.data?.message ||
          'Failed to create project.',
        'error'
      );
      throw err;
    }
  };

  const handleUserLogout = async () => {
    try {
      await adminLogout();
    } catch (err) {
      console.error('Logout error:', err);
    }

    if (handleLogout) {
      handleLogout();
    }

    navigate('/admin/login');
  };

  return (
    <main className="relative min-h-screen w-full bg-[#0a0a0a] text-white flex flex-col antialiased selection:bg-white selection:text-black select-none font-mono">
      <SmoothCursor />

      {/* Background StarField */}
      <StarField theme="dark" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6 flex-1 flex flex-col">
        {/* Top Header / Navigation Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2 rounded-xl border border-white/20 hover:border-white text-neutral-300 hover:text-white transition-colors cursor-pointer"
              title="Return to portfolio"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-neutral-400" />
                <h1 className="text-sm sm:text-base font-semibold tracking-wider text-white uppercase">
                  ace.exe // admin
                </h1>
              </div>

              <p className="text-[11px] text-neutral-500 font-mono">
                {user?.email
                  ? `Signed in as ${user.email}`
                  : 'Authenticated Administrator'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <Link
              to="/"
              className="px-3.5 py-2 rounded-xl border border-white/20 hover:border-white/50 text-xs font-mono uppercase tracking-wider text-neutral-300 hover:text-white transition-colors"
            >
              Portfolio
            </Link>

            <button
              type="button"
              onClick={handleUserLogout}
              className="px-3.5 py-2 rounded-xl border border-rose-500/40 hover:border-rose-400 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-mono uppercase tracking-wider text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Sections */}
        <div className="space-y-5 sm:space-y-6 flex-1">
          {/* Section A: Profile Name Management */}
          <ProfileNameSection
            currentName={profile?.name || 'Ashish Tiwari'}
            onUpdate={handleUpdateNameSubmit}
          />

          {/* Section B: Profile Picture Management */}
          <ProfileImageSection
            currentPfpUrl={profile?.profileImage || '/ace.png'}
            onUpdate={handleUpdatePfpSubmit}
          />

          {/* Section C: About Section */}
          <AboutEditor
            key={profile?.about || 'default'}
            initialAbout={profile?.about}
            onSave={handleSaveAboutSubmit}
          />

          {/* Section D: Skills Management */}
          <SkillsManager
            skills={skills.map((s) => s.name)}
            onAddSkill={handleAddSkillSubmit}
            onRequestDeleteSkill={(skill) =>
              setDeleteTarget({
                type: 'skill',
                name: skill,
              })
            }
          />

          {/* Section E: Resume Management */}
          <ResumeManager
            currentResumeName={
              profile?.resume
                ? profile.resume.split('/').pop()
                : undefined
            }
            onUpdate={handleUpdateResumeSubmit}
          />

          {/* Section F: Account Credentials Management */}
          <AccountSecuritySection
            currentEmail={user?.email}
            onUpdatePassword={handleUpdatePasswordSubmit}
            onUpdateEmail={handleUpdateEmailSubmit}
          />

          {/* Section G: Social Media Links Management */}
          <SocialLinksManager
            currentLinks={{
              linkedin: profile?.socialLinks?.linkedin ?? '',
              instagram: profile?.socialLinks?.instagram ?? '',
              github: profile?.socialLinks?.github ?? '',
              x: profile?.socialLinks?.twitter ?? '',
            }}
            onUpdate={handleUpdateSocialLinksSubmit}
          />

          {/* Section H: Project Management */}
          <section
            aria-label="Project Management"
            className="w-full rounded-2xl sm:rounded-3xl border border-white/20 bg-transparent p-5 sm:p-7 transition-colors hover:border-white/30 space-y-6"
          >
            <ProjectForm
              onAddProject={handleAddProjectSubmit}
            />

            <ProjectList
              projects={projects}
              onRequestDelete={(project) =>
                setDeleteTarget({
                  type: 'project',
                  project,
                })
              }
            />
          </section>
        </div>

        {/* Footer info */}
        <footer className="text-center py-4 border-t border-white/10 text-[11px] text-neutral-500 font-mono">
          ACE.EXE Admin Portal • Connected to backend API
        </footer>
      </div>

      {/* Global Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title={
          deleteTarget?.type === 'skill'
            ? `Delete Skill: ${deleteTarget.name}`
            : deleteTarget?.type === 'project'
            ? `Delete Project: ${deleteTarget.project.title}`
            : 'Confirm Deletion'
        }
        message={
          deleteTarget?.type === 'skill'
            ? `Are you sure you want to remove "${deleteTarget.name}" from your skills list?`
            : deleteTarget?.type === 'project'
            ? `Are you sure you want to delete the project "${deleteTarget.project.title}"? This will remove it from the projects showcase.`
            : 'Are you sure you want to proceed with deletion?'
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Global Toast Notifications */}
      <Toast
        toasts={toasts}
        onDismiss={removeToast}
      />
    </main>
  );
};

export default AdminDashboard;
