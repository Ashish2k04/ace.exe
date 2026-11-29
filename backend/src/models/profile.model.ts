import mongoose from "mongoose";

interface IProfile {
    name: string;
    profileImage: string;
    profileImageFileId?: string;
    about: string;
    resume?: string;
    resumeFileId? : string;
    socialLinks: {
        github: string;
        linkedin: string;
        instagram: string;
        twitter: string;
    };
}

const profileSchema = new mongoose.Schema<IProfile>({
    name: {
        type: String,
        trim: true,
        default: "Default User"
    },
    profileImage: {
        type: String,
        default: "https://ik.imagekit.io/tsiwfr1zi/ghost-default.jpg"
    },
    profileImageFileId: {
        type: String,
        trim: true
    },
    about: {
        type: String,
        trim: true,
        default: "I'm a Full Stack Developer passionate about building scalable web applications and exploring emerging technologies."
    },
    resume: {
        type: String,
    },
    resumeFileId: {
      type: String,
      trim: true
   },
   socialLinks: {
    github: {
        type: String,
        default: "https://github.com/Ashish2k04"
    },
    linkedin: {
        type: String,
        default: "https://linkedin.com/in/ashish2k04"
    },
    instagram: {
        type: String,
        default: "https://www.instagram.com/ashish_tiwari_2k4/"
    },
    twitter: {
        type: String,
        default: "https://x.com/alienx_js"
    }
}
});

const Profile = mongoose.model<IProfile>("Profile", profileSchema);

export default Profile;