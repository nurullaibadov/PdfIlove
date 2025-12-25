# PDF Tools Pro

A comprehensive PDF manipulation web application built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

### Document Conversion
- **Word to PDF / PDF to Word** - Convert between Microsoft Word and PDF formats
- **Excel to PDF / PDF to Excel** - Convert spreadsheets to and from PDF
- **PowerPoint to PDF / PDF to PowerPoint** - Convert presentations to and from PDF

### PDF Manipulation
- **Merge PDF** - Combine multiple PDF files into a single document
- **Split PDF** - Extract specific pages from PDF files
- **Compress PDF** - Reduce PDF file size while maintaining quality

### Image Conversion
- **PDF to JPG** - Convert PDF pages to image files
- **JPG to PDF** - Convert images to PDF documents

### User Features
- **Authentication** - Secure login and registration system
- **File Storage** - Store and manage all your processed files
- **File History** - View details of all your conversions
- **Download Files** - Download processed files anytime
- **Delete Files** - Remove files you no longer need

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom green/brown color scheme
- **Icons**: Lucide React
- **Backend**: Supabase (Database + Authentication + Storage + Edge Functions)
- **PDF Processing**: pdf-lib library
- **Build Tool**: Vite

## Setup Instructions

1. **Environment Variables**

   Update the `.env` file with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## Database Schema

The application uses Supabase with the following structure:

- **files** table: Stores metadata about processed files
  - User ID reference
  - Filename
  - File type (conversion/operation type)
  - File URL
  - File size
  - Timestamps

- **Storage bucket**: `pdf-files` for storing actual files

## Edge Functions

The following Supabase Edge Functions handle PDF processing:

1. `convert-document` - Document format conversions
2. `merge-pdf` - PDF merging operations
3. `split-pdf` - PDF splitting operations
4. `compress-pdf` - PDF compression
5. `pdf-to-image` - PDF to image conversion
6. `image-to-pdf` - Image to PDF conversion

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own files
- Secure authentication using Supabase Auth
- All API requests require authentication

## Design

- Custom green and brown gradient color scheme
- Responsive design for all screen sizes
- Modern UI with smooth transitions and animations
- Professional card-based layout for tools
- Clean and intuitive user interface

## Project Structure

```
src/
├── components/
│   ├── Auth/           # Login and registration
│   ├── Dashboard/      # Main dashboard and navigation
│   ├── Storage/        # File management interface
│   └── Tools/          # PDF manipulation tools
├── contexts/           # React contexts (Auth)
├── lib/               # Supabase client setup
└── App.tsx            # Main application component
```

## License

This project is built for demonstration purposes.
