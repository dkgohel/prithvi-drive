# Prithvidrive React

A modern React TypeScript application for secure cloud storage built on AWS S3.

## Features

- 🌍 **Modern React UI** - Built with TypeScript and modern React patterns
- 🔐 **AWS Cognito Authentication** - Secure user authentication
- ☁️ **S3 File Storage** - Upload, download, and manage files
- 📁 **Folder Management** - Create and navigate folders
- 💰 **Pricing Plans** - Integrated subscription system
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Beautiful UI** - Clean, modern interface with smooth animations

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Update configuration**
   Edit `src/config.ts` with your AWS settings:
   ```typescript
   export const CONFIG = {
     region: 'your-region',
     bucketName: 'your-bucket-name',
     userPoolId: 'your-user-pool-id',
     userPoolClientId: 'your-client-id',
     identityPoolId: 'your-identity-pool-id'
   };
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

## Project Structure

```
src/
├── components/
│   ├── Login.tsx          # Login component with pricing
│   ├── Login.css          # Login styles
│   ├── Dashboard.tsx      # Main dashboard
│   ├── Dashboard.css      # Dashboard styles
│   └── index.ts          # Component exports
├── config.ts             # AWS configuration
├── App.tsx              # Main app component
├── App.css              # Global styles
└── index.tsx            # App entry point
```

## Components

### Login Component
- Side-by-side layout with login form and pricing
- AWS Cognito authentication
- Plan selection with email integration
- Contact information section

### Dashboard Component
- File upload with drag & drop
- Folder creation and navigation
- File management (link, download, delete)
- Breadcrumb navigation
- Responsive file list

## Configuration

Update `src/config.ts` with your AWS settings:

- **region**: Your AWS region
- **bucketName**: S3 bucket name
- **userPoolId**: Cognito User Pool ID
- **userPoolClientId**: Cognito App Client ID
- **identityPoolId**: Cognito Identity Pool ID

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to S3 or hosting service**
   The `build` folder contains the production-ready files.

## AWS Setup

Ensure you have:
- S3 bucket with proper CORS configuration
- Cognito User Pool and Identity Pool
- Proper IAM roles and permissions

## License

MIT License - see original project for details.
