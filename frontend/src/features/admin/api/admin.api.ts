
import axios from "axios";

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// ---------- Types ----------

export interface SocialLinksData {
  github: string;
  linkedin: string;
  instagram: string;
  twitter: string;
}

export interface ProfileData {
  name: string;
  profileImage: string;
  about: string;
  resume?: string;
  socialLinks?: SocialLinksData;
}

export interface SkillData {
  _id: string;
  name: string;
}

export interface ProjectSkill {
  _id: string;
  name: string;
}

export interface ProjectData {
  _id: string;
  title: string;
  description: string;
  liveUrl?: string;
  githubUrl?: string;
  thumbnail: string;
  skills: ProjectSkill[];
}

export interface UpdateProfileInput {
  name?: string;
  about?: string;
  profileImg?: File;
  resume?: File;
}

export interface CreateProjectInput {
  title: string;
  description: string;
  liveUrl?: string;
  githubUrl?: string;
  thumbnail: File;
  skillIds: string[];
}

// ---------- Profile APIs ----------

export async function getProfile() {
  const response = await adminApi.get("/user/getProfile");
  return response.data;
}

export async function updateProfile(data: UpdateProfileInput) {
  const formData = new FormData();

  if (data.name) formData.append("name", data.name);
  if (data.about) formData.append("about", data.about);

  if (data.profileImg) {
    formData.append("profileImg", data.profileImg);
  }

  if (data.resume) {
    formData.append("resume", data.resume);
  }

  const response = await adminApi.patch(
    "/user/updateProfile",
    formData
  );

  return response.data;
}

// ---------- Social Links API ----------

// Backend model uses "twitter", SocialLinksManager uses "x" — we map here.
// Sends as JSON (no files) so express.json() parses it as an object, not a string.
export async function updateSocialLinks(links: {
  github: string;
  linkedin: string;
  instagram: string;
  twitter: string;
}) {
  const response = await adminApi.patch("/user/updateProfile", {
    socialLinks: links,
  });
  return response.data;
}

// ---------- Skills APIs ----------

export async function getSkills() {
  const response = await adminApi.get("/skill/getSkills");
  return response.data;
}

export async function createSkill(name: string) {
  const response = await adminApi.post("/skill/createSkill", {
    name,
  });

  return response.data;
}

export async function deleteSkill(id: string) {
  const response = await adminApi.delete(
    `/skill/deleteSkill/${id}`
  );

  return response.data;
}

// ---------- Projects APIs ----------

export async function getProjects() {
  const response = await adminApi.get("/project/getProject");
  return response.data;
}

export async function createProject(data: CreateProjectInput) {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("liveUrl", data.liveUrl || "");
  formData.append("githubUrl", data.githubUrl || "");
  formData.append("thumbnail", data.thumbnail);

  // Backend expects JSON string containing MongoDB skill IDs.
  formData.append("skills", JSON.stringify(data.skillIds));

  const response = await adminApi.post(
    "/project/createProject",
    formData
  );

  return response.data;
}

export async function deleteProject(id: string) {
  const response = await adminApi.delete(
    `/project/deleteProject/${id}`
  );

  return response.data;
}

// ---------- Account APIs ----------

export async function updateEmail(email: string) {
  const response = await adminApi.patch("/auth/updateEmail", {
    email,
  });

  return response.data;
}

export async function resetPassword(
  oldPassword: string,
  newPassword: string
) {
  const response = await adminApi.patch("/auth/resetPassword", {
    oldPassword,
    newPassword,
  });

  return response.data;
}

export async function logout() {
  const response = await adminApi.post("/auth/logout");
  return response.data;
}
