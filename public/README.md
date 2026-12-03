# Data Breach Explorer

## Project Description
This project is aimed at building a website that provides breach information available and easily accessible to everyone. Users can search for a company by name to check whether it has been involved in a known breach, browse all the breach records, explore visualized breach data, and check whether a password has appeared in known data breaches. All the breach and password data are sourced from Have I Been Pwned (HIBP).
## Key Features
**Breach Search**: Search for organizations and explore their reported data breaches.\
**Breach Details**: View detailed information about individual breaches, including affected accounts, breach dates, and exposed data types.\
**Password Checker**: Check whether a password has found in known data breaches.\
**Insights**: Explore data breach trends and statistics through visualizations.\
**Bookmarks**: Save and manage breaches of interest anonymously.
## Target Browsers
This website is designed primarily for desktop users accessing the website through modern web browsers, such as Google Chrome, Mozilla Firefox, Microsoft Edge, and Safari.
## Live Application
The application is deployed on Vercel and can be accessed at:

https://data-breach-explorer-lovat.vercel.app
## Developer Manual
[Developer Manual](docs/DeveloperManual.md)

# Developer Manual

## 1. System Overview
This project uses HTML, CSS and JavaScript to build the frontend, and Node.js and Express to build the backend. The backend handles requests from frontend and interacts with HIBP API and Supabase. This project uses anonymous authentication in Supabase, so users don't need to create accounts to save or unsave breaches that they are interest in.
## 2. Installation and Configuration
Make sure to have Node.js and npm installed before installing this project on your machine. 

First, download the Github repository:
`git clone https://github.com/qcisowpaj/data-breach-explorer.git`

Open the project directory:
`cd data-breach-explorer`

Install required dependencies: 
`npm install`

Create an `.env` file in the root directory and configure environment variables:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

You also need to enable anonymous authentication in your Supabase project, create a `Bookmarks` table and configure the appropriate Row Level Security(RLS) policies, making sure users can only access their own saved records.
## 3. Running the Application
In the directory that has `index.js`, run `npm start` to start the server. Then you can access the corresponding localhost address in your browser. (You might need to change the port number in the URL.)
## 4. Running Tests
The project currently does not include automated tests. Developers can manually test the following functionalities:
- Search for a company
- Sort breach records
- View breach details
- Save/unsave individual breaches
- Check a password
- View insights
- Navigate between pages
## 5. API Endpoints
`GET /api/breaches`: Get breaches from HIBP API\
`GET /api/bookmarks`: Get breaches saved by the current user\
`POST /api/bookmarks`: Save a breach to the current user's bookmark list\
`DELETE /api/bookmarks/:name`: Remove a breach from the current user's bookmark list\
`GET /api/passwords/range/:prefix`: Send the first five characters of the password's hash and to the HIBP API and return the corresponding suffixes and exposure counts.
## 6. Known Bugs and Limitations
- The breach-related features rely completely on the availability of external HIBP API
- Some pages are not fully responsive on smaller screens.
## 7. Roadmap for Future Development
Future developers may refine this project from the following aspects:
- Complete error handling on the backend
- Improve the responsive layout on mobile devices
- Realize cross-browser synchronization of bookmark status
- Improve the reliability of the project by implementing automated testing