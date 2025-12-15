# Gameboxd

This is a MERN stack video game review application with real-time social features for SI 679 Final Project!

## Deployment Info
* **Deployment URL:** https://<YOUR_IP>.nip.io

## Login Credentials (For Testing)
* **Username:** demo_user
* **Password:** password123
* *(Note: You can also register a new account freely)*

## .env Structure
PORT=6790
MONGO_URI='mongodb://127.0.0.1:27017'
MONGO_DBNAME='gameboxd'
RAWG_API_KEY='566f2ac0d17347d0a9e5914114a5b6f4'
# Add your JWT Keys here (RSA256)
JWT_PRIVATE_KEY="..."
JWT_PUBLIC_KEY="..."

## Local Development Instructions

### Prerequisites
* Node.js (v18+)
* MongoDB (v6+)

### Installation
Clone the repository:
- ```bash
git clone <REPO_URL>
cd gameboxd

Requires .env files in server/

Run in bash or terminal:
mongod --port 27017 --dbpath "C:\data\mdata" --replSet rs0 --bind_ip localhost

In new terminal run:
mongosh

Then in same terminal run (if no rs0 shown):
rs.initiate()

Then in server folder run:
npm start

Then in client folder run:
npm start

## Requirements Met

### Basic Criteria

- Authentication
- User-specific functionality (Users caan create accounts, log reviews, and only edit/delete data they own)
- Protected routes (JWTS)
- Error handing
- Thoughtful testing coverage 
- REST Architecture
- Clean API access on client

### Challenge Critiera - Medium

- Sockets
- Mongo change listers (MongoDB Change Streamts with watchCollection to detect databse insertions/updates and trigger socket events automatically)
- HTTPS (deployed on GCP)
- 3rd party API integration (RAWG video games database API to fetch game metadata)