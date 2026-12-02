# ace.exe --- Personal Portfolio

> A responsive, space-themed full-stack portfolio featuring a dynamic
> profile, projects, a protected admin dashboard, a contact form, and
> Echo AI.

```{=html}
<p align="center">
```
`<a href="https://heyace.space">`{=html}`<strong>`{=html}Live
Portfolio`</strong>`{=html}`</a>`{=html} ·
`<a href="https://github.com/Ashish2k04/ace.exe">`{=html}`<strong>`{=html}Source
Code`</strong>`{=html}`</a>`{=html}
```{=html}
</p>
```
## Overview

**ace.exe** is my personal developer portfolio. It presents my profile,
technical skills, projects, resume, and contact information through a
space-inspired interface. Profile, skills, and project content are
managed dynamically from MongoDB through a REST API.

The project also includes **Echo**, a portfolio-focused AI chatbot. Echo
uses Retrieval-Augmented Generation (RAG) to retrieve relevant portfolio
knowledge from Pinecone and provide context-grounded responses through a
language model.

## Screenshots

### Landing page

![Portfolio landing
page](https://ik.imagekit.io/tsiwfr1zi/ace_exe/projects/project_thumbnail_aD4zZjCr9)

### Echo AI chat panel

![Echo chat
panel](https://ik.imagekit.io/tsiwfr1zi/Screenshot%202026-12-02%20155455.png)

### Contact form

![Contact
form](https://ik.imagekit.io/tsiwfr1zi/Screenshot%202026-12-02%20155622.png)

### Admin login

![Admin
login](https://ik.imagekit.io/tsiwfr1zi/Screenshot%202026-12-02%20155721.png)

### Admin dashboard

![Admin
dashboard](https://ik.imagekit.io/tsiwfr1zi/Screenshot%202026-12-02%20155825.png)

### Project details

![Project details
page](https://ik.imagekit.io/tsiwfr1zi/Screenshot%202026-12-02%20155930.png)

## Features

-   Responsive layout for desktop, tablet, and mobile.
-   Space-inspired star field, animated details, and custom cursor.
-   Dark/light theme with preference saved in local storage.
-   Dynamic profile, about section, resume, and social links.
-   Skills marquee and project carousel populated from the backend.
-   Individual project detail routes.
-   Echo AI chat panel using RAG and vector search.
-   Contact form with validation and Web3Forms.
-   Protected admin login and dashboard.
-   Admin profile editor for name, about, profile image, resume, and
    social links.
-   Add/delete skills and create/delete projects from the dashboard.
-   Update admin email and password.
-   ImageKit media uploads and deletion.
-   Rate limiting on admin registration and login.
-   Lazy-loaded routes/components, loading UI, and not-found page.

## Tech Stack

### Frontend

React 19 · TypeScript · Vite · React Router · Tailwind CSS 4 · Motion ·
Axios · Lucide React · React Markdown · remark-gfm

### Backend

Node.js · TypeScript · Express 5 · MongoDB · Mongoose · JWT · bcryptjs ·
Express Validator · express-rate-limit · Multer

### AI / RAG

LangChain · Cohere · Google Gemini · Groq · Pinecone

### Services

MongoDB Atlas · ImageKit · Pinecone · Cohere · Gemini · Groq · Web3Forms
· Vercel · Render

## Architecture

``` mermaid
flowchart LR
    Browser[Visitor / Admin Browser] --> Frontend[React + TypeScript]
    Frontend -->|REST API| Backend[Express + TypeScript]
    Backend --> Mongo[(MongoDB)]
    Backend --> ImageKit[ImageKit media storage]
    Frontend -->|Contact form| Web3Forms[Web3Forms]
    Frontend -->|Question| Echo[Echo RAG pipeline]
    Echo --> Rewrite[Cohere question rewrite]
    Rewrite --> Embed[Cohere embeddings]
    Embed --> Pinecone[(Pinecone vector search)]
    Pinecone --> Context[Retrieved portfolio chunks]
    Context --> Gemini[Gemini chat model]
    Gemini -. fallback .-> Groq[Groq chat model]
    Gemini --> Answer[Echo response]
    Groq --> Answer
    Answer --> Frontend
```

## Application Workflow

### Portfolio data

1.  The browser loads the landing page.
2.  The frontend requests profile, skills, and projects concurrently
    from the backend.
3.  Express controllers query MongoDB through Mongoose.
4.  The frontend maps the returned data into the profile panel, skills
    marquee, and project carousel.
5.  A visitor can navigate to `/projects/:slug` to view a project.

If one of the initial data requests fails, the page can still use data
from the other successful requests.

### Echo AI --- RAG pipeline

Echo is powered by **Retrieval-Augmented Generation (RAG)**. RAG means
retrieving relevant information first and giving it to the AI as context
before generating an answer.

1.  The chat panel sends the user's question to `POST /api/echo/chat`.
2.  Cohere rewrites the question to improve retrieval.
3.  The rewritten question is embedded using Cohere's
    `embed-english-v3.0` model. If the primary embedding call fails, a
    configured fallback embedding client is attempted.
4.  Pinecone performs vector similarity search and returns up to 10
    matches with metadata.
5.  The retrieved `chunk_text` values are combined with the original
    question.
6.  The system prompt and context are sent to Gemini
    (`gemini-3.5-flash-lite`).
7.  If the Gemini chat call fails, LangChain's fallback uses Groq
    (`openai/gpt-oss-120b`).
8.  The generated answer is returned to the frontend.

**Flow:** Question → Cohere rewrite → Embedding → Pinecone top-10
retrieval → Context + original question → Gemini (Groq fallback) →
Answer.

The Pinecone index must be populated with the portfolio knowledge chunks
that Echo is expected to retrieve. The chat endpoint handles rewriting,
embedding, retrieval, and response generation.

### Contact form

1.  The visitor enters name, email, and message.
2.  The frontend validates the fields.
3.  The form sends a request directly to Web3Forms using
    `VITE_WEB3FORMS_ACCESS_KEY`.
4.  The modal shows success or error feedback.

The contact form submission is handled by Web3Forms, not by the Express
API.

### Admin dashboard

1.  Admin logs in at `/admin/login`.
2.  The backend verifies the email and bcrypt-hashed password.
3.  A signed JWT is set in an HTTP-only cookie.
4.  Dashboard API requests send the cookie with Axios `withCredentials`.
5.  Auth middleware verifies the token and checks that the admin account
    still exists.
6.  The admin manages profile data, social links, resume, skills, and
    projects.

Initial admin registration is protected by the
`x-admin-registration-key` request header. Registration and login
endpoints use rate limiting.

## Routes

### Frontend

  Route                Purpose
  -------------------- ---------------------------
  `/`                  Portfolio landing page
  `/projects/:slug`    Project details
  `/admin/login`       Admin login
  `/admin/dashboard`   Protected admin dashboard
  `/admin`             Redirects to dashboard
  `*`                  Not-found page

### Backend API

All API routes use the `/api` prefix.

  ----------------------------------------------------------------------------------------
  Method            Endpoint                           Purpose           Access
  ----------------- ---------------------------------- ----------------- -----------------
  POST              `/api/auth/register`               Register initial  Registration
                                                       admin             key + rate limit

  POST              `/api/auth/login`                  Admin login       Rate limit

  PATCH             `/api/auth/updateEmail`            Change admin      Admin
                                                       email             

  PATCH             `/api/auth/resetPassword`          Change admin      Admin
                                                       password          

  POST              `/api/auth/logout`                 Clear auth cookie ---

  GET               `/api/user/getProfile`             Get public        Public
                                                       profile           

  POST              `/api/user/createProfile`          Create profile    Admin
                                                       and upload        
                                                       image/resume      

  PATCH             `/api/user/updateProfile`          Update profile,   Admin
                                                       links, image, or  
                                                       resume            

  GET               `/api/skill/getSkills`             Get skills        Public

  POST              `/api/skill/createSkill`           Add skill         Admin

  DELETE            `/api/skill/deleteSkill/:id`       Delete skill      Admin

  GET               `/api/project/getProject`          Get projects with Public
                                                       skill names       

  POST              `/api/project/createProject`       Create project    Admin
                                                       and upload        
                                                       thumbnail         

  DELETE            `/api/project/deleteProject/:id`   Delete project    Admin
                                                       and thumbnail     

  POST              `/api/echo/chat`                   Ask Echo a        Public
                                                       question          

  GET               `/health`                          Backend health    Public
                                                       check             
  ----------------------------------------------------------------------------------------

**Implementation note:** Project create and delete endpoints are
implemented. A project update/edit endpoint is not currently present in
the backend routes.

## Admin Capabilities

-   Edit profile name and about text.
-   Upload/replace profile image and resume.
-   Update GitHub, LinkedIn, Instagram, and X/Twitter links.
-   Add or delete skills.
-   Create projects with title, description, live/GitHub links,
    thumbnail, and associated skills.
-   Delete projects.
-   Update admin email and password.

ImageKit stores uploaded media. MongoDB stores media URLs and file IDs
so old media can be removed when replaced or deleted.

## Repository Structure

``` text
ace.exe/
├── BRUNO/                     # Bruno API collection
├── backend/
│   ├── server.ts              # Connects MongoDB and starts Express
│   ├── .env.example
│   └── src/
│       ├── app.ts             # Middleware and API route mounts
│       ├── config/            # Environment, database, Pinecone
│       ├── controllers/       # Request handlers
│       ├── middlewares/       # Auth, uploads, rate limit, errors
│       ├── models/            # Mongoose schemas
│       ├── prompts/            # Echo and rewrite prompts
│       ├── routes/             # Express route definitions
│       ├── services/            # LLM, embedding, ImageKit
│       └── validations/        # Request validation
└── frontend/
    └── src/
        ├── app/                # App and route setup
        ├── components/          # Shared UI
        ├── context/             # Auth context
        └── features/
            ├── admin/           # Dashboard and management tools
            ├── auth/            # Login and protected route
            ├── landing/         # Portfolio, Echo, contact form
            └── projects/        # Project detail pages
```

## Package Count

The counts below are **direct package entries** declared in
`frontend/package.json` and `backend/package.json`. They exclude
transitive dependencies installed by npm.

  Workspace     Dependencies   Dev dependencies   Total direct packages
  ----------- -------------- ------------------ -----------------------
  Frontend                10                 12                      22
  Backend                 18                 10                      28
  **Total**           **28**             **22**                  **50**

### Frontend packages

**Dependencies (10):**

`@tailwindcss/vite`, `axios`, `lucide-react`, `motion`, `react`,
`react-dom`, `react-markdown`, `react-router`, `remark-gfm`,
`tailwindcss`

**Dev dependencies (12):**

`@eslint/js`, `@types/node`, `@types/react`, `@types/react-dom`,
`@vitejs/plugin-react`, `eslint`, `eslint-plugin-react-hooks`,
`eslint-plugin-react-refresh`, `globals`, `typescript`,
`typescript-eslint`, `vite`

### Backend packages

**Dependencies (18):**

`@google/generative-ai`, `@imagekit/nodejs`, `@langchain/cohere`,
`@langchain/core`, `@langchain/google-genai`, `@langchain/groq`,
`@pinecone-database/pinecone`, `bcryptjs`, `cookie-parser`, `cors`,
`dotenv`, `express`, `express-rate-limit`, `express-validator`,
`jsonwebtoken`, `mongoose`, `morgan`, `multer`

**Dev dependencies (10):**

`@types/bcryptjs`, `@types/cookie-parser`, `@types/cors`,
`@types/express`, `@types/jsonwebtoken`, `@types/morgan`,
`@types/multer`, `@types/node`, `tsx`, `typescript`

## Local Setup

### Requirements

-   Node.js and npm
-   MongoDB URI
-   ImageKit private key
-   Pinecone API key and index
-   Cohere API key(s)
-   Gemini API key
-   Groq API key
-   Web3Forms access key

### 1. Clone

``` bash
git clone https://github.com/Ashish2k04/ace.exe.git
cd ace.exe
```

### 2. Backend

``` bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in the values:

``` env
PORT=8000
NODE_ENV=development
JWT_SECRET=your_jwt_secret
MONGODB_URI=your_mongodb_uri
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
ADMIN_REGISTRATION_SECRET_KEY=your_admin_registration_secret
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
COHERE_EMBEDDING_API_KEY=your_cohere_api_key
COHERE_QUESTION_REWRITER_API_KEY=your_cohere_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_pinecone_index_name
```

Run the backend:

``` bash
npm run dev
```

The backend uses port `8000` by default. The committed `.env.example`
currently specifies `3000`; set `PORT` to the port you intend to use
locally.

### 3. Frontend

Open a second terminal:

``` bash
cd frontend
npm install
```

Create `frontend/.env`:

``` env
VITE_API_URL=http://localhost:8000/api
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
```

Run the frontend:

``` bash
npm run dev
```

### Build scripts

Frontend:

``` bash
npm run build
npm run preview
npm run lint
```

Backend:

``` bash
npm run build
npm start
```

## Deployment

Current deployment:

-   Frontend: Vercel
-   Backend: Render
-   Database: MongoDB
-   Uploaded media: ImageKit

Frontend production environment variables:

``` env
VITE_API_URL=https://ace-exe.onrender.com/api
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
```

Add the backend environment variables from `backend/.env.example` to
Render. Configure backend CORS to allow the production frontend domains.

## Security

-   Admin passwords are hashed with bcryptjs.
-   JWT authentication uses HTTP-only cookies.
-   Protected requests verify the JWT and admin record.
-   Registration requires the secret `x-admin-registration-key` header.
-   Login and registration are rate-limited.
-   Never commit `.env` files or expose MongoDB credentials, JWT secret,
    ImageKit private key, AI provider keys, Pinecone credentials, or the
    admin registration secret.
-   `VITE_*` variables are included in the frontend build. Only put
    public/client-safe values such as the Web3Forms access key there.

## API Testing

The repository includes a `BRUNO/` collection. Import it into Bruno and
configure the base URL and request variables for your local or deployed
backend.

## Author

**Ashish Tiwari**

-   Portfolio: [heyace.space](https://heyace.space)
-   GitHub: [@Ashish2k04](https://github.com/Ashish2k04)
-   LinkedIn: [ashish2k04](https://www.linkedin.com/in/ashish2k04)

------------------------------------------------------------------------

```{=html}
<p align="center">
```
Built with curiosity, code, and a little cosmic inspiration. ✦
```{=html}
</p>
```
