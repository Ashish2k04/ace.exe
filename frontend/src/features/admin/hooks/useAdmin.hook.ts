
import { useCallback, useEffect, useState } from "react";

import {
  getProfile,
  getSkills,
  getProjects,
  updateProfile,
  createSkill,
  deleteSkill,
  createProject,
  deleteProject,
  updateEmail,
  resetPassword,
  logout,
  updateSocialLinks,
} from "../api/admin.api";

import type {
  ProfileData,
  SkillData,
  ProjectData,
  UpdateProfileInput,
  CreateProjectInput,
} from "../api/admin.api";

// Admin project format used by the existing frontend components.
export interface AdminProject {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
}

export function useAdmin() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [skills, setSkills] = useState<SkillData[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile, skills and projects from backend.
  const refreshAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [profileResponse, skillsResponse, projectsResponse] =
        await Promise.all([
          getProfile(),
          getSkills(),
          getProjects(),
        ]);

      const profileData: ProfileData = profileResponse.user;
      const skillsData: SkillData[] = skillsResponse.skills;
      const projectsData: ProjectData[] = projectsResponse.projects;

      setProfile(profileData);
      setSkills(skillsData);

      // Convert backend project data into frontend project format.
      const formattedProjects: AdminProject[] = projectsData.map(
        (project) => ({
          id: project._id,
          title: project.title,
          category: "Project",
          description: project.description,
          technologies: project.skills.map((skill) => skill.name),
          imageUrl: project.thumbnail,
          liveUrl: project.liveUrl,
          githubUrl: project.githubUrl,
        })
      );

      setProjects(formattedProjects);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to fetch admin data.";

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAdminData().catch(() => {});
  }, [refreshAdminData]);

  // ---------- Profile ----------

  const handleUpdateProfile = async (
    data: UpdateProfileInput
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await updateProfile(data);

      if (response.user) {
        setProfile(response.user);
      }

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to update profile."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateName = async (name: string) => {
    return handleUpdateProfile({ name });
  };

  const handleUpdateAbout = async (about: string) => {
    return handleUpdateProfile({ about });
  };

  const handleUpdateProfileImage = async (file: File) => {
    return handleUpdateProfile({ profileImg: file });
  };

  const handleUpdateResume = async (file: File) => {
    return handleUpdateProfile({ resume: file });
  };

  // ---------- Skills ----------

  const handleCreateSkill = async (name: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await createSkill(name);

      if (response.skill) {
        setSkills((previous) => [
          ...previous,
          response.skill,
        ]);
      }

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to create skill."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await deleteSkill(id);

      setSkills((previous) =>
        previous.filter((skill) => skill._id !== id)
      );

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete skill."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ---------- Projects ----------

  const handleCreateProject = async (
    data: CreateProjectInput
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await createProject(data);

      // Refresh because backend populates project skills.
      await refreshAdminData();

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to create project."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await deleteProject(id);

      setProjects((previous) =>
        previous.filter((project) => project.id !== id)
      );

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete project."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ---------- Account ----------

  const handleUpdateEmail = async (email: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await updateEmail(email);

      // Update displayed email after successful backend response.
      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to update email."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (
    oldPassword: string,
    newPassword: string
  ) => {
    setLoading(true);
    setError(null);

    try {
      return await resetPassword(oldPassword, newPassword);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to update password."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ---------- Social Links ----------

  // SocialLinksManager uses key "x", backend model uses "twitter" — map here.
  const handleUpdateSocialLinks = async (links: {
    github: string;
    linkedin: string;
    instagram: string;
    x: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await updateSocialLinks({
        github: links.github,
        linkedin: links.linkedin,
        instagram: links.instagram,
        twitter: links.x,
      });

      // Reflect the updated social links locally so ProfilePanel shows new data instantly.
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              socialLinks: {
                github: links.github,
                linkedin: links.linkedin,
                instagram: links.instagram,
                twitter: links.x,
              },
            }
          : prev
      );

      return response;
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Failed to update social links."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      // Backend clears the authentication cookie.
    }
  };

  return {
    profile,
    skills,
    projects,
    loading,
    error,

    refreshAdminData,

    handleUpdateProfile,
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
    handleLogout,
  };
}

export default useAdmin;
